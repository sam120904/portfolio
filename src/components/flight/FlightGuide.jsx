import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { drawRobot } from "./robot";
import { sizeCanvas } from "./cinematic";
import SuitScene from "./SuitScene";

gsap.registerPlugin(ScrollTrigger);

function guidePose(section, elapsed, progress, reduced) {
  const step = reduced ? 0 : Math.sin(elapsed * 7 + progress * 12);
  const hover = reduced ? 0 : Math.sin(elapsed * 2.7);
  switch (section) {
    case "experience":
      return { stride: step, y: -Math.abs(step) * 2, yaw: .72 };
    case "skills":
      return { point: .92 + hover * .08, yaw: .28, y: hover };
    default:
      return { flight: .88, y: hover * 2, yaw: -.16, bank: .12, bladePose: true };
  }
}

export default function FlightGuide({ section, projects: entries }) {
  const ref = useRef(null);
  const [project, setProject] = useState(entries?.[0]?.id);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const track = canvas.parentElement;
    const scroller = canvas.closest(".site-scroll");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const projects = section === "projects";
    const canHover = projects && matchMedia("(hover: hover)");
    const vertical = section === "skills" || section === "experience";
    const page = track.closest(".page");
    const cards = projects ? [...track.querySelectorAll(".project-wrap")] : [];
    let surface;
    let progress = 0;
    let active = false;
    let started = 0;
    let timer;
    let lastRow;
    let lastCard;
    let lastX;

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
    }

    function position(selected) {
      if (!projects && (!vertical || motion.matches)) return;
      const target = { x: 0, y: 0 };
      if (vertical) target.y = progress * Math.max(0, track.clientHeight - canvas.offsetHeight);
      if (cards.length) {
        // Cards have different heights and can expand. Follow the nearest
        // landing, keeping the visitor's choice when cards share a row.
        const readingLine = scroller.clientHeight * .36 - track.getBoundingClientRect().top;
        const distance = card => Math.abs(card.offsetTop - readingLine);
        const nearest = cards.reduce((a, b) => distance(a) <= distance(b) ? a : b);
        const focused = cards.find(card => card.matches(":focus-within"));
        const hovered = canHover.matches && cards.find(card => card.matches(":hover"));
        const card = selected || [focused, hovered, lastCard].find(item => item?.offsetTop === nearest.offsetTop) || nearest;
        const width = Math.min(card.offsetWidth, 488);
        target.x = card.offsetLeft + (card.offsetWidth - width) / 2;
        target.y = card.offsetTop;
        if (lastCard === card && lastRow === target.y && lastX === target.x && canvas.offsetWidth === width) return;
        lastCard = card;
        lastX = target.x;
        setProject(card.dataset.project);
        canvas.style.width = width + "px";
      }
      // Cross rows in the reserved space, never sweep over another project's copy.
      if (motion.matches) {
        lastRow = target.y;
        gsap.set(canvas, { ...target, opacity: 1, overwrite: true });
      } else if (projects && target.y !== lastRow) {
        lastRow = target.y;
        gsap.set(canvas, { ...target, opacity: 0, overwrite: true });
        gsap.to(canvas, { opacity: 1, duration: .28 });
      } else {
        gsap.to(canvas, { ...target, ease: "power2.out", duration: .54, overwrite: "auto" });
      }
    }

    function sync() {
      window.clearInterval(timer);
      if (!active || document.hidden || (vertical && page.hasAttribute("data-speaking"))) return;
      if (projects) {
        lastX = undefined;
        position();
        return;
      }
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
      if (projects) trigger.refresh();
      else surface = sizeCanvas(canvas, 2);
      position();
      paint();
    });
    if (!projects) resize.observe(canvas);
    resize.observe(track);
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    }, { root: scroller });
    visibility.observe(track);
    const handoff = vertical && new MutationObserver(sync);
    if (handoff) handoff.observe(page, { attributes: true, attributeFilter: ["data-speaking"] });
    const followCard = event => {
      if (event.type === "pointerenter" && canvas.matches(":focus-within") &&
          canvas.querySelector(":focus-visible")) return;
      position(event.currentTarget);
    };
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
      if (handoff) handoff.disconnect();
      resize.disconnect();
      gsap.killTweensOf(canvas);
      window.clearInterval(timer);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [section, entries]);

  if (section === "projects") {
    return (
      <div ref={ref} className="project-guide">
        <SuitScene key={project} section={section} project={project} title={entries?.find(p=>p.id===project)?.shortName || entries?.find(p=>p.id===project)?.name} />
      </div>
    );
  }
  return <canvas className={`flight-guide flight-guide--${section}`} ref={ref} aria-hidden="true" />;
}
