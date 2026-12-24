import { useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/AC DC - Back In Black (Official Video).mp3";
const AUDIO_VOLUME = 0.4;

export default function IntroOverlay() {
  const [entered, setEntered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const audioRef = useRef(null);
  const enterButtonRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = AUDIO_VOLUME;
    }
    if (!entered) {
      enterButtonRef.current?.focus();
    }
  }, [entered]);

  function handleEnter(event) {
    event.stopPropagation();
    const audio = audioRef.current;
    if (audio && !hasError) {
      audio.volume = AUDIO_VOLUME;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
    setEntered(true);
  }

  function handleEnterMuted(event) {
    event.stopPropagation();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setEntered(true);
  }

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
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />

      {!entered && (
        <div
          className="intro-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="intro-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="intro-card card">
            <span className="tag tag--accent intro-eyebrow">Welcome</span>
            <h1 className="intro-title" id="intro-title">Samarth Sharma</h1>
            <p className="intro-subtitle muted">
              Ready to step into the portfolio? Choose whether to enter with intro music.
            </p>
            <div className="intro-actions">
              <button
                ref={enterButtonRef}
                className="button button--primary intro-enter"
                type="button"
                onClick={handleEnter}
              >
                ENTER
              </button>
              <button
                className="button button--light intro-silent"
                type="button"
                onClick={handleEnterMuted}
              >
                Enter without sound
              </button>
            </div>
          </div>
        </div>
      )}

      {entered && !hasError && (
        <button
          className="audio-toggle"
          type="button"
          onClick={handleTogglePlayback}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Pause background music" : "Play background music"}
          title={isPlaying ? "Pause music" : "Play music"}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4.5" height="16" rx="1.2" />
              <rect x="13.5" y="4" width="4.5" height="16" rx="1.2" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M7.5 4.8a1 1 0 0 1 1.52-.85l10.2 6.2a1 1 0 0 1 0 1.7l-10.2 6.2A1 1 0 0 1 7.5 17.2V4.8Z" />
            </svg>
          )}
        </button>
      )}
    </>
  );
}
