import { useEffect, useRef } from "react";

const COLORS = ["#FFB7D5", "#FF9CC7", "#FFD0E4", "#FF7EB6", "#FFC8DC"];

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
    const petals = [];
    const size = { width: 0, height: 0 };
    let pixelRatio = 1;
    let wind = 0;
    let frameId = 0;
    let running = false;
    let resolutionQuery;

    const targetCount = () => (reducedMotion.matches ? 5 : size.width < 700 ? 28 : 55);

    function clearCanvas() {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
    }

    function makePetal(x, y, burst = false) {
      const labelled = !burst && !reducedMotion.matches && Math.random() < 1 / 6;
      return {
        x,
        y,
        size: labelled ? 15 + Math.random() * 5 : 5 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.05,
        vx: burst ? (Math.random() - 0.5) * 9 : Math.random() * 0.8 - 0.2,
        vy: burst ? -Math.random() * 7 - 2 : 0.7 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        word: labelled ? words[Math.floor(Math.random() * words.length)] : "",
        burst,
      };
    }

    function drawPetal(petal) {
      context.save();
      context.translate(petal.x, petal.y);
      context.rotate(petal.rotation);
      context.scale(1, Math.abs(Math.cos(petal.phase)) * 0.6 + 0.4);
      const petalSize = petal.size;
      context.beginPath();
      context.moveTo(0, -petalSize);
      context.bezierCurveTo(petalSize, -petalSize * 0.7, petalSize * 0.9, petalSize * 0.7, 0, petalSize);
      context.bezierCurveTo(-petalSize * 0.9, petalSize * 0.7, -petalSize, -petalSize * 0.7, 0, -petalSize * 0.55);
      context.lineTo(-petalSize * 0.18, -petalSize);
      context.closePath();
      context.fillStyle = petal.color;
      context.fill();
      context.lineWidth = 1;
      context.strokeStyle = themeRef.current === "dark" ? "#7D3453" : "#C0577F";
      context.stroke();
      context.restore();

      if (petal.word) {
        context.save();
        context.font = "600 12px Fredoka, system-ui, sans-serif";
        context.textAlign = "center";
        context.fillStyle = themeRef.current === "dark" ? "#E1DFEA" : "#1E293B";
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
          petal.rotationSpeed = 0;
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
        petal.rotation += petal.rotationSpeed;
        if (petal.burst) {
          petal.vx *= 0.97;
          petal.vy += 0.12;
          if (petal.vy > 1.6) {
            petal.burst = false;
            petal.vx = Math.random() * 0.8 - 0.2;
            petal.vy = 1;
          }
        }
        petal.x += petal.vx + Math.sin(petal.phase) * 0.7 + (windRef.current ? wind * (1.5 + petal.size / 8) : 0);
        petal.y += petal.vy;
        if (petal.y > size.height + 40 || petal.x < -80 || petal.x > size.width + 80) {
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
      for (let index = 0; index < amount; index += 1) petals.push(makePetal(x, y, true));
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
