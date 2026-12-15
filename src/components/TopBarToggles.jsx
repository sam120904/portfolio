import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export default function TopBarToggles({ theme, onToggleTheme, petalsEnabled, onTogglePetals, windEnabled, onToggleWind }) {
  const windLayerRef = useRef(null);
  const windButtonRef = useRef(null);
  const whooshRef = useRef(null);
  const themeChoiceRef = useRef(false);
  const previousPetalsRef = useRef(petalsEnabled);

  useEffect(() => {
    try {
      themeChoiceRef.current = window.localStorage.getItem("portfolio-theme") === "dark" || window.localStorage.getItem("portfolio-theme") === "light";
    } catch {
      themeChoiceRef.current = false;
    }
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      if (!themeChoiceRef.current) onToggleTheme(preference.matches ? "dark" : "light", true);
    };
    preference.addEventListener("change", followSystem);
    return () => preference.removeEventListener("change", followSystem);
  }, [onToggleTheme]);

  useLayoutEffect(() => {
    const layer = windLayerRef.current;
    if (!layer) return undefined;
    const button = windButtonRef.current;
    const whoosh = whooshRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wasEnabled = previousPetalsRef.current;
    previousPetalsRef.current = petalsEnabled;
    let timeline;

    if (petalsEnabled) {
      if (reducedMotion) {
        gsap.set(layer, { x: 0, scale: 1, rotation: 0, opacity: 1, visibility: "visible" });
        gsap.set(whoosh, { opacity: 0 });
      } else {
        timeline = gsap.timeline();
        timeline.fromTo(layer, { x: "100%", scale: 0.3, rotation: 25, opacity: 0, visibility: "visible", transformOrigin: "100% 50%" }, { x: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.52, ease: "back.out(2.4)" });
        timeline.to(button, { scaleX: 1.15, scaleY: 0.85, duration: 0.09, transformOrigin: "50% 50%", yoyo: true, repeat: 1, ease: "power1.out" }, "<0.42");
        timeline.fromTo(whoosh, { opacity: 0.9, x: 0 }, { opacity: 0, x: -12, duration: 0.2, stagger: 0.035, ease: "power1.out" }, "<0.2");
        timeline.to(layer, { rotation: -2, duration: 0.08, yoyo: true, repeat: 1, ease: "sine.inOut" }, "<0.03");
      }
    } else if (!wasEnabled) {
      gsap.set(layer, { x: 0, scale: 1, rotation: 0, visibility: "hidden", opacity: 0 });
    } else if (reducedMotion) {
      timeline = gsap.to(layer, { opacity: 0, duration: 0.15, onComplete: () => gsap.set(layer, { visibility: "hidden" }) });
    } else {
      timeline = gsap.timeline({ onComplete: () => gsap.set(layer, { visibility: "hidden" }) });
      timeline.to(layer, { x: -6, duration: 0.08, ease: "power1.out" });
      timeline.to(layer, { x: "100%", scale: 0.3, rotation: -20, opacity: 0, duration: 0.37, ease: "back.in(1.8)" });
    }

    return () => timeline?.kill();
  }, [petalsEnabled]);

  function handleThemeClick() {
    themeChoiceRef.current = true;
    const nextTheme = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem("portfolio-theme", nextTheme);
    } catch {
      // Keep the current tab's choice even if storage is blocked.
    }
    onToggleTheme(nextTheme);
  }

  return (
    <div className="topbar-controls" aria-label="Appearance and animation controls">
      <div className="petal-control-wrap">
        <span className="wind-slot-sizer" aria-hidden="true"><span>〰</span> Wind: off</span>
        <button className="control-button petal-toggle" type="button" onClick={onTogglePetals} aria-pressed={petalsEnabled} aria-label={`Turn petals ${petalsEnabled ? "off" : "on"}`}>
          <span aria-hidden="true">✿</span> Petals: {petalsEnabled ? "on" : "off"}
        </button>
        <div ref={windLayerRef} className={`wind-layer${petalsEnabled ? "" : " is-inert"}`} aria-hidden={!petalsEnabled}>
          <button ref={windButtonRef} className="control-button wind-toggle" type="button" onClick={onToggleWind} aria-pressed={windEnabled} aria-label={`Turn wind ${windEnabled ? "off" : "on"}`} tabIndex={petalsEnabled ? 0 : -1} disabled={!petalsEnabled}>
            <span aria-hidden="true">〰</span> Wind: {windEnabled ? "on" : "off"}
          </button>
          <span ref={whooshRef} className="wind-whoosh" aria-hidden="true"><i /><i /><i /></span>
        </div>
      </div>
      <button className="control-button theme-button" type="button" onClick={handleThemeClick} aria-pressed={theme === "dark"} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
        <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span> Theme
      </button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {`Theme ${theme}. Petals ${petalsEnabled ? "on" : "off"}. Wind ${windEnabled ? "on" : "off"}.`}
      </span>
    </div>
  );
}
