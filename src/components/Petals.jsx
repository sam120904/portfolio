import { useEffect, useRef } from "react";

const COLORS = ["#22D3EE", "#3B82F6", "#75E6FF"];

export default function Petals({ enabled, windEnabled, theme, words, controllerRef }) {
  const canvasRef = useRef(null);
  const enabledRef = useRef(enabled);
  const windRef = useRef(windEnabled);
  const themeRef = useRef(theme);
  const engineRef = useRef({ start: null, stop: null, resize: null, seed: null, reducedMotion: null });
  const previousEnabledRef = useRef(enabled);

  useEffect(() => { enabledRef.current = enabled; }, [enabled]);
  useEffect(() => { windRef.current = windEnabled; }, [windEnabled]);
  useEffect(() => { themeRef.current = theme; }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scroller = document.querySelector(".site-scroll");
    const content = [...scroller.querySelectorAll(".page:not(.page--hero) .page-content")];
    const footer = scroller.querySelector(".site-footer");
    let readingAreas = [];
    let scrollTop = scroller.scrollTop;
    let footerTop;
    const petals = [];
    const size = { width: 0, height: 0 };
    let pixelRatio = 1;
    let wind = 0;
    let frameId = 0;
    let running = false;
    let resolutionQuery;

    const targetCount = () => (reducedMotion.matches ? 5 : size.width < 700 ? 12 : 28);

    function clearCanvas() {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
    }

    function makePetal(x, y, burst = false) {
      const labelled = !burst && !reducedMotion.matches && Math.random() < 1 / 10;
      return {
        x,
        y,
        size: labelled ? 3 : 1 + Math.random() * 1.5,
        vx: burst ? (Math.random() - 0.5) * 9 : Math.random() * 0.8 - 0.2,
        vy: burst ? -Math.random() * 7 - 2 : 0.7 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        word: labelled ? words[Math.floor(Math.random() * words.length)] : "",
        burst,
      };
    }

    // Cache layout coordinates so the animation loop never measures the DOM.
    function measureContent() {
      readingAreas = content.map(block => {
        const top = block.parentElement.offsetTop + block.offsetTop;
        const left = block.parentElement.offsetLeft + block.offsetLeft;
        return { top: top - 18, bottom: top + block.offsetHeight + 18,
          left: left - 10, right: left + block.offsetWidth + 10 };
      });
      footerTop = footer.offsetTop;
      handleScroll();
    }

    function handleScroll() {
      scrollTop = scroller.scrollTop;
      if (reducedMotion.matches && enabledRef.current) draw();
    }

    function obscuresContent({ x, y, word }) {
      const pageY = y + scrollTop;
      if (pageY < readingAreas[0].top - 24) return false;
      const margin = word ? word.length * 3.5 + 6 : 3;
      if (pageY >= footerTop - 24 || x + margin > size.width - 54 || x < margin) return true;
      return readingAreas.some(area =>
        pageY >= area.top - 24 && pageY <= area.bottom + 8 &&
        x >= area.left - margin && x <= area.right + margin);
    }

    function drawPetal(petal) {
      if (!petal.burst && obscuresContent(petal)) return;
      context.save();
      context.translate(petal.x, petal.y);
      const radius = petal.size;
      context.fillStyle = petal.color;
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
      if (petal.word) {
        context.strokeStyle = petal.color;
        context.strokeRect(-6, -6, 12, 12);
      }
      context.restore();

      if (petal.word) {
        context.save();
        context.font = "500 11px 'JetBrains Mono', monospace";
        context.textAlign = "center";
        context.fillStyle = themeRef.current === "dark" ? "#75E6FF" : "#075985";
        context.fillText(petal.word, petal.x, petal.y + petal.size + 14);
        context.restore();
      }
    }

    function draw() {
      clearCanvas();
      petals.forEach(drawPetal);
    }

    function resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      size.width = width;
      size.height = height;
      const bitmapWidth = Math.round(width * pixelRatio);
      const bitmapHeight = Math.round(height * pixelRatio);
      if (canvas.width !== bitmapWidth) canvas.width = bitmapWidth;
      if (canvas.height !== bitmapHeight) canvas.height = bitmapHeight;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (reducedMotion.matches && enabledRef.current) seed(true);
      else draw();
    }

    function seed(staticOnly = false) {
      petals.length = 0;
      for (let index = 0; index < targetCount(); index += 1) {
        const petal = makePetal(Math.random() * size.width, Math.random() * size.height);
        if (staticOnly) {
          petal.vx = 0;
          petal.vy = 0;
          petal.word = "";
        }
        petals.push(petal);
      }
      draw();
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    function animate() {
      if (!running || !enabledRef.current || reducedMotion.matches || document.hidden) return;
      clearCanvas();
      for (let index = petals.length - 1; index >= 0; index -= 1) {
        const petal = petals[index];
        petal.phase += 0.04;
        if (petal.burst) {
          petal.vx *= 0.97;
          petal.vy += 0.12;
          if (petal.vy > 1.6) {
            petals.splice(index, 1);
            continue;
          }
        }
        petal.x += petal.vx + Math.sin(petal.phase) * 0.7 + (windRef.current ? wind * (1.5 + petal.size / 8) : 0);
        petal.y += petal.vy;
        if (petal.y > size.height + 40 || petal.x < -80 || petal.x > size.width + 80) {
          if (petal.burst) {
            petals.splice(index, 1);
            continue;
          }
          petal.y = -20;
          petal.x = Math.random() * size.width;
          petal.vx = Math.random() * 0.8 - 0.2;
          petal.vy = 0.7 + Math.random() * 1.2;
          petal.burst = false;
        }
        drawPetal(petal);
      }
      wind *= 0.96;
      frameId = window.requestAnimationFrame(animate);
    }

    function start() {
      if (running || !enabledRef.current || reducedMotion.matches || document.hidden) return;
      running = true;
      frameId = window.requestAnimationFrame(animate);
    }

    function burst(x, y, amount) {
      if (!enabledRef.current || reducedMotion.matches) return;
      for (let index = 0; index < amount && petals.length < targetCount() + 64; index += 1) petals.push(makePetal(x, y, true));
      if (!running && !document.hidden) start();
    }

    function handleVisibility() {
      if (document.hidden) {
        stop();
      } else if (enabledRef.current) {
        resize();
        if (reducedMotion.matches) seed(true);
        else start();
      }
    }

    function handleMotionChange() {
      stop();
      if (!enabledRef.current) return;
      seed(reducedMotion.matches);
      if (!reducedMotion.matches) start();
    }

    function handleResolutionChange() {
      resize();
      watchResolutionChange();
    }

    function watchResolutionChange() {
      resolutionQuery?.removeEventListener("change", handleResolutionChange);
      resolutionQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      resolutionQuery.addEventListener("change", handleResolutionChange);
    }

    function handlePointerMove(event) {
      if (windRef.current) wind += Math.max(-1, Math.min(1, (event.movementX || 0) / 40)) * 0.4;
    }

    engineRef.current = { start, stop, resize, seed, reducedMotion };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const layoutObserver = new ResizeObserver(measureContent);
    for (const block of content) {
      layoutObserver.observe(block);
      layoutObserver.observe(block.parentElement);
    }
    layoutObserver.observe(scroller.querySelector("#home"));
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    measureContent();
    window.addEventListener("resize", resize, { passive: true });
    window.visualViewport?.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", handleMotionChange);
    watchResolutionChange();
    resize();
    if (enabledRef.current) {
      seed(reducedMotion.matches);
      start();
    }
    if (controllerRef) controllerRef.current = { burst };

    return () => {
      stop();
      resizeObserver.disconnect();
      layoutObserver.disconnect();
      scroller.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleMotionChange);
      resolutionQuery?.removeEventListener("change", handleResolutionChange);
      if (controllerRef) controllerRef.current = null;
      engineRef.current = { start: null, stop: null, resize: null, seed: null, reducedMotion: null };
    };
  }, [controllerRef, words]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const wasEnabled = previousEnabledRef.current;
    previousEnabledRef.current = enabled;
    if (enabled) {
      canvas.hidden = false;
      canvas.style.opacity = "0";
      const frame = window.requestAnimationFrame(() => {
        engineRef.current.stop?.();
        engineRef.current.resize?.();
        if (engineRef.current.reducedMotion?.matches) engineRef.current.seed?.(true);
        else engineRef.current.seed?.();
        engineRef.current.start?.();
        canvas.style.opacity = "1";
      });
      return () => window.cancelAnimationFrame(frame);
    }
    if (!wasEnabled) {
      engineRef.current.stop?.();
      const context = canvas.getContext("2d");
      context?.save();
      context?.setTransform(1, 0, 0, 1, 0, 0);
      context?.clearRect(0, 0, canvas.width, canvas.height);
      context?.restore();
      canvas.hidden = true;
      return undefined;
    }
    canvas.style.opacity = "0";
    const timeout = window.setTimeout(() => {
      engineRef.current.stop?.();
      const context = canvas.getContext("2d");
      context?.save();
      context?.setTransform(1, 0, 0, 1, 0, 0);
      context?.clearRect(0, 0, canvas.width, canvas.height);
      context?.restore();
      canvas.hidden = true;
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [enabled]);

  return <canvas ref={canvasRef} className="petal-canvas" aria-hidden={!enabled} />;
}
