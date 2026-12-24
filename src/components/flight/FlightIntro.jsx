import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { duration, renderFlight, sizeCanvas } from "./cinematic";

export default function FlightIntro({ sequence, onFinish }) {
  const overlay = useRef(null);
  const canvas = useRef(null);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const skip = () => onFinish(sequence);
    const onKey = event => {
      if (event.key === "Escape") skip();
    };
    const onInteraction = event => {
      // The persistent audio button sits above the intro. Focus precedes its click.
      if (event.target.closest?.(".audio-toggle")) return;
      if (event.type === "focusin" && overlay.current?.contains(event.target)) return;
      skip();
    };
    // Leave room for the timeline to catch up after slow rendering frames.
    const timer = window.setTimeout(skip, duration * 2 * 1000);
    const clock = { seconds: 0 };
    let surface;
    const paint = () => {
      if (surface?.w && surface.h) renderFlight(surface, clock.seconds);
    };
    const resize = () => {
      surface = sizeCanvas(canvas.current);
      if (!surface) skip();
      else paint();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.current);
    resize();

    const animation = gsap.context(() => {
      gsap.timeline({ onComplete: () => onFinish(sequence, true) })
        .to(clock, { seconds: duration, duration, ease: "none", onUpdate: paint }, 0)
        .to(".flight-greeting", { opacity: 1, y: 0, duration: .31, ease: "power2.out" }, 1.69)
        .to(".flight-greeting", { opacity: 0, y: -8, duration: .24 }, 3.54)
        .to(".flight-progress", { scaleX: 1, duration: 5.55, ease: "none" }, 0)
        .to(".shock-front", { opacity: .95, scale: 1, duration: .57, ease: "power2.in" }, 5.52)
        .to(overlay.current, { opacity: 0, duration: .6, ease: "power2.inOut" }, 5.85);
    }, overlay);
    try {
      sessionStorage.setItem("portfolio-flight-seen", "true");
    } catch {
      // Explicit playback also works with session storage disabled.
    }
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    document.addEventListener("keydown", onKey, options);
    document.addEventListener("focusin", onInteraction, options);
    document.addEventListener("visibilitychange", skip, options);
    window.addEventListener("wheel", skip, { ...options, passive: true });
    window.addEventListener("touchmove", onInteraction, { ...options, passive: true });
    motion.addEventListener("change", skip, options);
    return () => {
      listeners.abort();
      observer.disconnect();
      animation.revert();
      window.clearTimeout(timer);
    };
  }, [onFinish, sequence]);

  return (
    <div ref={overlay} className="intro-overlay" onClick={event => {
      event.stopPropagation();
      onFinish(sequence);
    }}>
      <canvas className="flight-screen" ref={canvas} aria-hidden="true" />
      <div className="shock-front" aria-hidden="true" />
      <p className="flight-greeting">Hey! Welcome to Samarth's workspace.</p>
      <div className="flight-progress" aria-hidden="true" />
      <button className="button boot-skip" type="button">Skip intro</button>
    </div>
  );
}
