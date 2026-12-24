import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { gsap } from "gsap";

const Avatar = forwardRef(function Avatar({ onActivate }, ref) {
  const bodyRef = useRef(null);
  const torsoRef = useRef(null);
  const headRef = useRef(null);
  const backpackRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftForearmRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const eyesRef = useRef(null);
  const walkTimelineRef = useRef(null);
  const idleTimelineRef = useRef(null);
  const lookTimelineRef = useRef(null);
  const specialTimelineRef = useRef(null);
  const modeRef = useRef("idle");
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const eyeNode = eyesRef.current;
    const bodyNodes = [bodyRef.current, torsoRef.current, headRef.current, backpackRef.current, leftArmRef.current, rightArmRef.current, leftForearmRef.current, rightForearmRef.current, leftLegRef.current, rightLegRef.current];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = reducedMotion.matches;
    const onMotionChange = (event) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        idleTimelineRef.current?.pause();
        lookTimelineRef.current?.pause();
        walkTimelineRef.current?.pause();
        blink.pause();
        specialTimelineRef.current?.pause();
      } else if (!document.hidden) {
        if (modeRef.current === "idle") {
          idleTimelineRef.current?.play();
          lookTimelineRef.current?.play();
        } else if (modeRef.current === "walk") {
          walkTimelineRef.current?.play();
        }
        blink.play();
      }
    };
    reducedMotion.addEventListener("change", onMotionChange);

    const idle = gsap.timeline({ repeat: -1, paused: true });
    idle.to(torsoRef.current, { scaleY: 1.02, duration: 1.75, yoyo: true, repeat: 1, transformOrigin: "50% 100%", ease: "sine.inOut" });
    idleTimelineRef.current = idle;

    const look = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
    look.to(headRef.current, { rotation: 4, duration: 0.45, transformOrigin: "50% 90%", ease: "sine.inOut" })
      .to(headRef.current, { rotation: 0, duration: 0.5, ease: "sine.inOut" });
    lookTimelineRef.current = look;

    const blink = gsap.to(eyesRef.current, { scaleY: 0.08, duration: 0.09, repeat: -1, repeatDelay: 3.6, yoyo: true, transformOrigin: "50% 50%", ease: "power1.inOut" });
    if (reducedMotion.matches) blink.pause();

    const walk = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
    walk.fromTo(leftLegRef.current, { rotation: -18 }, { rotation: 18, duration: 0.1, transformOrigin: "-5px -45px", ease: "sine.inOut" }, 0)
      .fromTo(rightLegRef.current, { rotation: 18 }, { rotation: -18, duration: 0.1, transformOrigin: "5px -45px", ease: "sine.inOut" }, 0)
      .fromTo(leftArmRef.current, { rotation: 17 }, { rotation: -17, duration: 0.1, transformOrigin: "-16px -78px", ease: "sine.inOut" }, 0)
      .fromTo(rightArmRef.current, { rotation: -17 }, { rotation: 17, duration: 0.1, transformOrigin: "16px -78px", ease: "sine.inOut" }, 0)
      .to(bodyRef.current, { y: -2.5, duration: 0.1, ease: "sine.inOut" }, 0)
      .to(backpackRef.current, { rotation: 4, duration: 0.1, transformOrigin: "-16px -75px", ease: "sine.inOut" }, 0);
    walkTimelineRef.current = walk;

    function onVisibilityChange() {
      if (document.hidden) {
        idle.pause();
        look.pause();
        walk.pause();
        blink.pause();
        specialTimelineRef.current?.pause();
      } else {
        if (modeRef.current === "idle" && !reducedMotionRef.current) {
          idle.play();
          look.play();
        } else if (modeRef.current === "walk" && !reducedMotionRef.current) {
          walk.play();
        }
        if (!reducedMotionRef.current) blink.play();
        specialTimelineRef.current?.play();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      reducedMotion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      idle.kill();
      look.kill();
      walk.kill();
      blink.kill();
      specialTimelineRef.current?.kill();
      gsap.killTweensOf(eyeNode);
      gsap.killTweensOf(bodyNodes);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    setMotion(mode, speed = 1, reduced = false) {
      modeRef.current = mode;
      reducedMotionRef.current = reduced;
      specialTimelineRef.current?.kill();
      if (mode === "walk" && !reduced) {
        idleTimelineRef.current?.pause();
        lookTimelineRef.current?.pause();
        walkTimelineRef.current?.timeScale(Math.max(0.65, Math.min(1.65, speed))).play();
      } else {
        walkTimelineRef.current?.pause(0);
        gsap.to(bodyRef.current, { y: 0, duration: 0.2, overwrite: true });
        gsap.to(backpackRef.current, { rotation: 0, duration: 0.2, overwrite: true });
        gsap.to([leftArmRef.current, rightArmRef.current, leftLegRef.current, rightLegRef.current], { rotation: 0, duration: 0.22, overwrite: true });
        if (mode === "idle" && !reduced) {
          idleTimelineRef.current?.play();
          lookTimelineRef.current?.play();
        } else {
          idleTimelineRef.current?.pause();
          lookTimelineRef.current?.pause();
        }
        if (mode === "contact" && !reduced) {
          specialTimelineRef.current = gsap.timeline();
          specialTimelineRef.current.to(bodyRef.current, { rotation: -3, duration: 0.35, transformOrigin: "0px 0px", ease: "sine.out" })
            .to(leftLegRef.current, { rotation: -48, duration: 0.35, transformOrigin: "-5px -45px", ease: "sine.out" }, "<")
            .to(rightLegRef.current, { rotation: -40, duration: 0.35, transformOrigin: "5px -45px", ease: "sine.out" }, "<")
            .to([leftArmRef.current, rightArmRef.current], { rotation: 8, duration: 0.35, ease: "sine.out" }, "<");
        }
      }
    },
    setWalkSpeed(speed) {
      walkTimelineRef.current?.timeScale(Math.max(0.65, Math.min(1.65, speed)));
    },
    face(direction, reduced = false) {
      gsap.to(bodyRef.current, { scaleX: direction, duration: reduced ? 0 : 0.2, transformOrigin: "0px 0px", ease: "power2.out", overwrite: true });
    },
    wave() {
      specialTimelineRef.current?.kill();
      specialTimelineRef.current = gsap.timeline();
      specialTimelineRef.current.to(rightArmRef.current, { rotation: -80, duration: 0.25, transformOrigin: "16px -78px", ease: "back.out(1.8)" })
        .to(rightForearmRef.current, { rotation: 20, duration: 0.16, yoyo: true, repeat: 3, transformOrigin: "23px -61px", ease: "sine.inOut" }, "<0.1")
        .to(rightArmRef.current, { rotation: 0, duration: 0.2, ease: "sine.inOut" });
    },
    celebrate() {
      specialTimelineRef.current?.kill();
      walkTimelineRef.current?.pause();
      specialTimelineRef.current = gsap.timeline({ onComplete: () => {
        if (modeRef.current === "walk" && !reducedMotionRef.current) walkTimelineRef.current?.play();
      } });
      specialTimelineRef.current.to(bodyRef.current, { y: -15, duration: 0.24, ease: "power2.out" })
        .to([leftArmRef.current, rightArmRef.current], { rotation: (index) => index === 0 ? 110 : -110, duration: 0.22, ease: "back.out(2)" }, "<")
        .to(bodyRef.current, { y: 0, duration: 0.35, ease: "bounce.out" })
        .to([leftArmRef.current, rightArmRef.current], { rotation: 0, duration: 0.25, ease: "sine.inOut" }, "<0.1");
    },
    squish() {
      gsap.fromTo(bodyRef.current, { scaleX: 0.92, scaleY: 0.92 }, { scaleX: 1, scaleY: 1, duration: 0.15, transformOrigin: "0px 0px", ease: "back.out(2)", overwrite: true });
    },
  }), []);

  function activate(event) {
    event.stopPropagation();
    onActivate?.(event.clientX, event.clientY, event.type === "click");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate(event);
    }
  }

  return (
    <g ref={bodyRef} className="guide-avatar" role="button" tabIndex="0" aria-label="Samarth, walking portfolio guide. Press Enter or Space to hear the section guide." onClick={activate} onKeyDown={handleKeyDown}>
      <rect className="guide-avatar-hit" x="-34" y="-148" width="68" height="153" />
      <ellipse className="traveller-shadow" cx="0" cy="3" rx="20" ry="4" />
      <g className="traveller-body">
        <g ref={backpackRef}>
          <path d="M-21 -82 Q-34 -78 -32 -50 L-26 -35 L-13 -40 L-12 -74Z" fill="#79513B" stroke="var(--scene-ink)" strokeWidth="3" />
          <path d="M-29 -83 Q-35 -88 -31 -94 L-12 -94 Q-8 -91 -12 -83Z" fill="#C28A58" stroke="var(--scene-ink)" strokeWidth="3" />
          <path d="M-27 -91 Q-31 -101 -25 -103 L-5 -100 Q0 -98 -4 -91Z" fill="#D5B28B" stroke="var(--scene-ink)" strokeWidth="2.5" />
          <path d="M-28 -52 Q-20 -58 -12 -52" fill="none" stroke="#D3A06A" strokeWidth="3" />
        </g>
        <g ref={leftLegRef}>
          <path d="M-10 -49 L-5 -46 L-12 -20 L-19 -19 L-18 -30Z" fill="#65734D" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-20 -20 L-11 -20 L-13 -7 L-28 -6 Q-30 -10 -26 -14Z" fill="#76503A" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-25 -7 L-12 -7" stroke="#D5B28B" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g ref={rightLegRef}>
          <path d="M5 -47 L12 -49 L19 -23 L13 -19 L6 -29Z" fill="#788354" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M12 -20 L21 -21 L27 -13 Q30 -10 27 -6 L12 -7Z" fill="#80583D" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 -7 L28 -7" stroke="#D5B28B" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g ref={leftArmRef}>
          <path d="M-17 -82 Q-26 -79 -27 -67 L-23 -55 L-17 -57 L-14 -72Z" fill="#D7A83C" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <g ref={leftForearmRef}><path d="M-24 -57 L-18 -58 L-12 -43 L-17 -40 L-24 -49Z" fill="#D7A83C" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" /><circle cx="-14" cy="-41" r="4" fill="#A96B49" stroke="var(--scene-ink)" strokeWidth="2" /></g>
        </g>
        <g ref={rightArmRef}>
          <path d="M17 -82 Q26 -80 27 -67 L23 -55 L17 -57 L14 -72Z" fill="#D7A83C" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
          <g ref={rightForearmRef}><path d="M24 -57 L18 -58 L12 -43 L17 -40 L24 -49Z" fill="#D7A83C" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" /><circle cx="14" cy="-41" r="4" fill="#A96B49" stroke="var(--scene-ink)" strokeWidth="2" /></g>
        </g>
        <path ref={torsoRef} d="M-17 -85 Q0 -94 17 -85 L21 -54 Q0 -45 -21 -54Z" fill="#D7A83C" stroke="var(--scene-ink)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-7 -84 L0 -73 L7 -84" fill="#F2D89C" stroke="var(--scene-ink)" strokeWidth="2" />
        <path d="M0 -73 L0 -51" stroke="#9D762B" strokeWidth="2" />
        <g ref={headRef}>
          <path d="M-12 -91 L-11 -102 L11 -102 L12 -90" fill="#A96B49" stroke="var(--scene-ink)" strokeWidth="2.5" />
          <ellipse cx="0" cy="-112" rx="18" ry="22" fill="#BD825D" stroke="var(--scene-ink)" strokeWidth="3" />
          <g fill="#2B2023" stroke="var(--scene-ink)" strokeWidth="2.5">
            <circle cx="-14" cy="-126" r="7" /><circle cx="-7" cy="-136" r="8" /><circle cx="3" cy="-139" r="8" />
            <circle cx="13" cy="-133" r="8" /><circle cx="18" cy="-123" r="7" /><circle cx="-18" cy="-118" r="6" />
          </g>
          <g ref={eyesRef}>
            <ellipse cx="-7" cy="-113" rx="1.8" ry="2.5" fill="#1E293B" />
            <ellipse cx="7" cy="-113" rx="1.8" ry="2.5" fill="#1E293B" />
          </g>
          <path d="M-14 -116 Q-7 -122 0 -117 M0 -117 Q7 -122 14 -116" fill="none" stroke="#2B2023" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-7" cy="-112" r="7" fill="none" stroke="var(--scene-ink)" strokeWidth="2.5" />
          <circle cx="7" cy="-112" r="7" fill="none" stroke="var(--scene-ink)" strokeWidth="2.5" />
          <path d="M0 -112 L0 -111" stroke="var(--scene-ink)" strokeWidth="2.5" />
          <path d="M-4 -103 Q0 -100 4 -103" fill="none" stroke="#754735" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
});

export default Avatar;
