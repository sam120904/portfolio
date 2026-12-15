import { useEffect } from "react";

export default function Sakura({ controllerRef, windEnabled, words }) {
  useEffect(() => {
    const canvas = document.querySelector(".sakura-canvas");
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const theme = getComputedStyle(document.documentElement);
    const petalColors = ["--petal-mid", "--petal-dark", "--petal-light"].map((name) => theme.getPropertyValue(name).trim());
    const inkColor = theme.getPropertyValue("--text").trim();
    const particles = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let wind = 0;
    let frame = 0;
    let running = false;
    const isMobile = () => window.innerWidth < 700;
    const baseline = () => (reducedMotion.matches ? 5 : isMobile() ? 28 : 55);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw();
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
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        word: labelled ? words[Math.floor(Math.random() * words.length)] : "",
        burst,
      };
    }

    function drawPetal(petal) {
      context.save();
      context.translate(petal.x, petal.y);
      context.rotate(petal.rotation);
      context.scale(1, Math.abs(Math.cos(petal.phase)) * 0.6 + 0.4);
      const size = petal.size;
      context.beginPath();
      context.moveTo(0, -size);
      context.bezierCurveTo(size, -size * 0.7, size * 0.9, size * 0.7, 0, size);
      context.bezierCurveTo(-size * 0.9, size * 0.7, -size, -size * 0.7, 0, -size * 0.55);
      context.lineTo(-size * 0.18, -size);
      context.closePath();
      context.fillStyle = petal.color;
      context.fill();
      context.lineWidth = petal.word ? 2 : 1.5;
      context.strokeStyle = inkColor;
      context.stroke();
      context.restore();

      if (petal.word) {
        context.save();
        context.font = "600 12px Fredoka, system-ui, sans-serif";
        context.textAlign = "center";
        context.fillStyle = inkColor;
        context.fillText(petal.word, petal.x, petal.y + petal.size + 14);
        context.restore();
      }
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      particles.forEach(drawPetal);
    }

    function animate() {
      if (!running || reducedMotion.matches || document.hidden) return;
      context.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const petal = particles[i];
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
        petal.x += petal.vx + Math.sin(petal.phase) * 0.7 + (canvas.dataset.wind === "on" ? wind * (1.5 + petal.size / 8) : 0);
        petal.y += petal.vy;
        if (petal.y > height + 30 || petal.x < -60 || petal.x > width + 60) {
          if (particles.length > baseline() && !petal.word) {
            particles.splice(i, 1);
            continue;
          }
          petal.y = -20;
          petal.x = Math.random() * width;
          petal.vx = Math.random() * 0.8 - 0.2;
          petal.vy = 0.7 + Math.random() * 1.2;
          petal.burst = false;
        }
        drawPetal(petal);
      }
      wind *= 0.96;
      frame = window.requestAnimationFrame(animate);
    }

    function setStaticPetals() {
      particles.length = 0;
      for (let i = 0; i < baseline(); i += 1) {
        const petal = makePetal(Math.random() * width, Math.random() * height);
        petal.word = "";
        particles.push(petal);
      }
      draw();
    }

    function start() {
      if (running || reducedMotion.matches || document.hidden) return;
      running = true;
      frame = window.requestAnimationFrame(animate);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(frame);
    }

    function handleVisibility() {
      if (document.hidden) stop();
      else if (reducedMotion.matches) setStaticPetals();
      else start();
    }

    function handleMotionPreference() {
      stop();
      setStaticPetals();
      if (!reducedMotion.matches) start();
    }

    function handlePointerMove(event) {
      wind += Math.max(-1, Math.min(1, (event.movementX || 0) / 40)) * 0.4;
    }

    function burst(x, y, amount) {
      if (reducedMotion.matches) return;
      for (let i = 0; i < amount; i += 1) particles.push(makePetal(x, y, true));
      if (!running && !document.hidden) start();
    }

    controllerRef.current = { burst };
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", handleMotionPreference);
    resize();
    if (reducedMotion.matches) setStaticPetals();
    else {
      for (let i = 0; i < baseline(); i += 1) particles.push(makePetal(Math.random() * width, Math.random() * height));
      start();
    }

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", handleMotionPreference);
      controllerRef.current = null;
    };
  }, [controllerRef, words]);

  useEffect(() => {
    const canvas = document.querySelector(".sakura-canvas");
    if (canvas) canvas.dataset.wind = windEnabled ? "on" : "off";
  }, [windEnabled]);

  return <canvas className="sakura-canvas" aria-hidden="true" />;
}
