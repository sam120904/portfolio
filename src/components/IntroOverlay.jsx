import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Github, Linkedin, Volume2, VolumeX } from "lucide-react";
import { portfolio } from "../data/portfolio";
import PowerCore from "./PowerCore";

export function ProfileLinks() {
  return (
    <div className="profile-links">
      {portfolio.contact.filter(({ label }) => ["LinkedIn", "GitHub"].includes(label)).map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer">
          {label === "GitHub" ? <Github size={18} /> : <Linkedin size={18} />}{label}
        </a>
      ))}
    </div>
  );
}

const AUDIO_SRC = "/AC DC - Back In Black (Official Video).mp3";
const AUDIO_VOLUME = 0.4;

function BootSequence({ onFinish }) {
  const overlay = useRef(null);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = Number(document.documentElement.dataset.boot);
    const remaining = Math.max(0, 2850 - (performance.now() - start));
    const skip = () => onFinish(false);
    const onKey = (event) => {
      if (event.key === "Escape" || event.key === "Tab") skip();
    };
    const onFocus = (event) => {
      if (!overlay.current?.contains(event.target)) skip();
    };
    const timeout = window.setTimeout(skip, remaining);
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: skip, defaults: { ease: "power2.out" } });
      timeline
        .from(".boot-caption", { opacity: 0, y: 8, duration: .3 })
        .from(".core-hud", { opacity: 0, scale: 1.16, transformOrigin: "center", duration: .55 }, .12)
        .from(".core-housing", { rotation: -32, scale: .74, opacity: 0, transformOrigin: "center", duration: .75 }, .28)
        .from(".core-winding", { rotation: 76, opacity: 0, transformOrigin: "center", duration: .72 }, .44)
        .from(".core-light", { opacity: 0, scale: .1, transformOrigin: "center", duration: .48 }, .94)
        .from(".boot-track span", { scaleX: 0, duration: 1.4, ease: "power1.inOut" }, .12)
        .to(".boot-caption, .boot-track", { opacity: 0, duration: .2 }, 1.6)
        .to(overlay.current, { opacity: 0, duration: .52, ease: "power1.inOut" }, 1.75);
      timeline.timeScale(Math.max(1, 2270 / Math.max(remaining, 1)));
    }, overlay);
    try {
      sessionStorage.setItem("portfolio-boot-seen", "true");
    } catch {
      // Storage may have become unavailable since the initial theme check.
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    motion.addEventListener("change", skip);
    return () => {
      ctx.revert();
      window.clearTimeout(timeout);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      motion.removeEventListener("change", skip);
    };
  }, [onFinish]);

  return (
    <div ref={overlay} className="intro-overlay" onClick={(event) => event.stopPropagation()}>
      <div className="boot-console" aria-hidden="true">
        <PowerCore prefix="boot" />
        <div className="boot-caption">Initializing engineering lab</div>
        <div className="boot-track"><span /></div>
      </div>
      <button className="button boot-skip" type="button" onClick={() => onFinish(false)}>Skip intro</button>
    </div>
  );
}

export default function IntroOverlay() {
  const [booting, setBooting] = useState(() => {
    const start = document.documentElement.dataset.boot;
    return Boolean(start) && performance.now() - Number(start) < 2200 &&
      !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef(null);

  useLayoutEffect(() => {
    if (!booting) delete document.documentElement.dataset.boot;
  }, [booting]);

  function handleTogglePlayback(event) {
    event.stopPropagation();
    const audio = audioRef.current;
    if (!audio || hasError) return;

    if (audio.paused) {
      audio.volume = AUDIO_VOLUME;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />

      {booting && <BootSequence onFinish={setBooting} />}

      {!hasError && (
        <button
          className="audio-toggle"
          type="button"
          onClick={handleTogglePlayback}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Pause background music" : "Play background music"}
          title={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      )}
    </>
  );
}
