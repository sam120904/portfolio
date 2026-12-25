import { useLayoutEffect, useRef } from "react";

export default function FlightIntro({ sequence, onFinish }) {
  const overlay = useRef(null);
  const video = useRef(null);
  const progress = useRef(null);

  useLayoutEffect(() => {
    const player = video.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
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
    // Exit on a stalled connection, without putting a time limit on a playing clip.
    let timer = window.setTimeout(skip, 5000);
    let lastTime = 0;
    const updateProgress = () => {
      if (player.currentTime <= lastTime || !Number.isFinite(player.duration)) return;
      lastTime = player.currentTime;
      window.clearTimeout(timer);
      timer = window.setTimeout(skip, 5000);
      progress.current.style.transform = `scaleX(${lastTime / player.duration})`;
    };
    const finish = () => {
      window.clearTimeout(timer);
      overlay.current.classList.add("is-finishing");
      timer = window.setTimeout(() => onFinish(sequence, true), 300);
    };
    try {
      sessionStorage.setItem("portfolio-flight-seen", "true");
    } catch {
      // Explicit playback also works with session storage disabled.
    }
    player.addEventListener("timeupdate", updateProgress, options);
    player.addEventListener("ended", finish, options);
    player.addEventListener("error", skip, options);
    document.addEventListener("keydown", onKey, options);
    document.addEventListener("focusin", onInteraction, options);
    document.addEventListener("visibilitychange", skip, options);
    window.addEventListener("wheel", skip, { ...options, passive: true });
    window.addEventListener("touchmove", onInteraction, { ...options, passive: true });
    motion.addEventListener("change", skip, options);
    player.play().catch(() => {
      if (!listeners.signal.aborted) skip();
    });
    return () => {
      listeners.abort();
      player.pause();
      window.clearTimeout(timer);
    };
  }, [onFinish, sequence]);

  return (
    <div ref={overlay} className="intro-overlay" onClick={event => {
      event.stopPropagation();
      onFinish(sequence);
    }}>
      <video ref={video} className="flight-screen" src="/Samarth-Workspace.mp4"
        muted playsInline disablePictureInPicture aria-label="Hey! Welcome to Samarth’s workspace." />
      <div ref={progress} className="flight-progress" aria-hidden="true" />
      <button className="button boot-skip" type="button">Skip intro</button>
    </div>
  );
}
