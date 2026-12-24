import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import FlightIntro from "./flight/FlightIntro";
import { Github, Linkedin, Volume2, VolumeX } from "lucide-react";
import { portfolio } from "../data/portfolio";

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

export default function IntroOverlay({ replay }) {
  const [played, setPlayed] = useState(() => {
    const start = document.documentElement.dataset.boot;
    const run = start && performance.now() - Number(start) < 2200 &&
      !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return run ? -1 : 0;
  });
  const booting = replay > played;
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const audioRef = useRef(null);
  const pausedByUser = useRef(false);

  useLayoutEffect(() => {
    if (!booting) delete document.documentElement.dataset.boot;
  }, [booting]);

  const startMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || audio.error || !audio.paused || pausedByUser.current) return;
    audio.volume = AUDIO_VOLUME;
    try {
      await audio.play();
    } catch (error) {
      setNeedsGesture(error.name === "NotAllowedError");
    }
  }, []);

  const finishIntro = useCallback((sequence, completed = false) => {
    setPlayed(sequence);
    setNeedsGesture(false);
    if (completed && !document.hidden) startMusic();
  }, [startMusic]);

  useEffect(() => {
    if (!needsGesture || booting || hasError) return;
    // Browsers can require a user gesture before the first audible playback.
    function retry(event) {
      if (event.target.closest?.(".audio-toggle, .replay-flight")) return;
      setNeedsGesture(false);
      startMusic();
    }
    document.addEventListener("click", retry);
    return () => document.removeEventListener("click", retry);
  }, [needsGesture, booting, hasError, startMusic]);

  function handleTogglePlayback(event) {
    event.stopPropagation();
    const audio = audioRef.current;
    if (!audio || hasError) return;

    setNeedsGesture(false);
    pausedByUser.current = !audio.paused;
    if (audio.paused) {
      startMusic();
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
        preload={booting ? "auto" : "none"}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />

      {booting && <FlightIntro sequence={replay} onFinish={finishIntro} />}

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
