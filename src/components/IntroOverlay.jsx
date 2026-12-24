import { useLayoutEffect, useRef, useState } from "react";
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

      {booting && <FlightIntro sequence={replay} onFinish={setPlayed} />}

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
