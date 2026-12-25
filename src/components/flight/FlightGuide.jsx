import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { drawRobot } from "./robot";
import { sizeCanvas } from "./cinematic";

gsap.registerPlugin(ScrollTrigger);

function guidePose(section, elapsed, progress, reduced) {
  const step = reduced ? 0 : Math.sin(elapsed * 7 + progress * 12);
  const hover = reduced ? 0 : Math.sin(elapsed * 2.7);
  switch (section) {
    case "about": {
      const landing = reduced ? 0 : Math.max(0, 1 - elapsed / .85) ** 2;
      return { flight: landing, y: -landing * 22, yaw: -.28 };
    }
    case "experience":
      return { stride: step, y: -Math.abs(step) * 2, yaw: .72 };
    case "skills":
      return { point: .92 + hover * .08, yaw: .28, y: hover };
    case "projects":
      return { flight: .54, bank: hover * .11, y: hover * 3, yaw: -.24 };
    case "contact":
      return { flight: .34, wave: reduced ? .9 : Math.min(1, elapsed * 2, Math.max(0, 4 - elapsed)), y: hover * 3 };
    default:
      return { flight: .88, y: hover * 2, yaw: -.16, bank: .12, bladePose: true };
  }
}

export default function FlightGuide({ section }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const track = canvas.parentElement;
    const scroller = canvas.closest(".site-scroll");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const projects = section === "projects";
    const canHover = projects && matchMedia("(hover: hover)");
    const vertical = section === "skills" || section === "experience";
    const cards = projects ? [...track.querySelectorAll(".project-wrap")] : [];
    let surface;
    let progress = 0;
    let active = false;
    let started = 0;
    let timer;
    let lastRow;

    function paint() {
      if (!surface?.w || !surface.h) return;
      const { ctx, w, h } = surface;
      const t = motion.matches ? 0 : (performance.now() - started) / 1000;
      const pose = guidePose(section, t, progress, motion.matches);
      const scale = Math.min(w, h) / 107;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, scale);
      ctx.translate(0, pose.y);
      drawRobot(ctx, pose, t);
      ctx.restore();
      if (section === "about" && t >= 1.1) window.clearInterval(timer);
    }

    function position(selected) {
      if (motion.matches || (!projects && !vertical)) return;
      const target = { x: 0, y: 0 };
      if (vertical) target.y = progress * Math.max(0, track.clientHeight - canvas.offsetHeight);
      if (cards.length) {
        // A disclosure can resize the track while its summary still has focus.
        const focused = cards.find(card => {
          if (!card.matches(":focus-within")) return false;
          const bounds = card.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < scroller.clientHeight;
        });
        const hovered = canHover.matches && cards.find(card => card.matches(":hover"));
        const card = selected || focused || hovered || cards[Math.round(progress * (cards.length - 1))];
        target.x = card.offsetLeft + (card.offsetWidth - canvas.offsetWidth) / 2;
        target.y = card.offsetTop;
      }
      // Cross rows in the reserved space, never sweep over another project's copy.
      if (projects && target.y !== lastRow) {
        lastRow = target.y;
        gsap.set(canvas, { ...target, opacity: 0, overwrite: true });
        gsap.to(canvas, { opacity: 1, duration: .28 });
      } else {
        gsap.to(canvas, { ...target, ease: "power2.out", duration: .54, overwrite: "auto" });
      }
    }

    function sync() {
      window.clearInterval(timer);
      if (!active || document.hidden) return;
      started = performance.now();
      if (motion.matches) {
        gsap.killTweensOf(canvas);
        gsap.set(canvas, { x: 0, y: 0, opacity: 1 });
      } else {
        position();
        timer = window.setInterval(paint, 1000 / 24);
      }
      paint();
    }

    const resize = new ResizeObserver(() => {
      surface = sizeCanvas(canvas, 2);
      if (projects) trigger.refresh();
      position();
      paint();
    });
    resize.observe(canvas);
    resize.observe(track);
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    }, { root: scroller });
    visibility.observe(track);
    const followCard = event => position(event.currentTarget);
    for (const card of cards) {
      card.addEventListener("pointerenter", followCard);
      card.addEventListener("focusin", followCard);
    }
    const trigger = (projects || vertical) && ScrollTrigger.create({
      trigger: track, scroller, start: "top 75%", end: "bottom 40%",
      onUpdate: self => {
        progress = self.progress;
        position();
      },
    });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      if (trigger) trigger.kill();
      for (const card of cards) {
        card.removeEventListener("pointerenter", followCard);
        card.removeEventListener("focusin", followCard);
      }
      visibility.disconnect();
      resize.disconnect();
      gsap.killTweensOf(canvas);
      window.clearInterval(timer);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [section]);

  return <canvas className={`flight-guide flight-guide--${section}`} ref={ref} aria-hidden="true" />;
}
