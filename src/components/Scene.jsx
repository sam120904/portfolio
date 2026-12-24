import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Avatar from "./Avatar";
import SpeechBubble from "./SpeechBubble";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const DESKTOP_ROUTE = "M 386 850 C 324 824 324 790 390 760 C 453 730 466 690 403 666 C 342 642 317 614 352 582 C 386 550 450 535 413 500 C 376 465 305 452 322 416 C 339 380 434 371 412 337 C 391 303 307 294 325 261 C 344 228 441 212 407 181 C 373 150 299 142 324 109 C 346 80 409 74 384 42";
const MOBILE_ROUTE = "M 18 79 C 49 25 69 28 91 77 C 111 119 137 108 157 61 C 177 18 198 16 216 60 C 234 103 256 105 277 61 C 298 19 322 24 341 66 C 354 92 369 94 381 74";

const SPEECH = {
  home: "Hi, I'm Samarth! Ready for a walk through my work?",
  about: "Every adventure starts with curiosity.",
  experience: "This is where I began applying my skills to real-world problems.",
  skills: "Every skill is another tool in my backpack.",
  projects: "Welcome to my project village. Every building has a story.",
  wins: "These milestones remind me how far I've travelled.",
  education: "Learning never stops.",
  learning: "I'm always adding something new to my map.",
  certificates: "Each milestone marks another step along the way.",
  contact: "The road ends here. Let's talk.",
};

const LABELS = {
  home: "HERO", about: "ABOUT", experience: "EXPERIENCE", skills: "SKILLS", projects: "PROJECTS",
  wins: "WINS", education: "EDUCATION", learning: "LEARNING", certificates: "CERTIFICATES", contact: "CONTACT",
};

function Scenery({ mobile, farDecorRef, nearDecorRef }) {
  if (mobile) {
    return (
      <g className="scene-scenery">
        <g ref={farDecorRef}><path d="M0 79 Q38 45 76 76 T154 74 T232 73 T310 71 T390 73 L390 120 L0 120Z" className="scene-hill-far" /><path d="M0 79 Q38 45 76 76 T154 74 T232 73 T310 71 T390 73" className="scene-hill-edge" /></g>
        <g ref={nearDecorRef}>
          <path d="M0 100 Q50 70 100 98 T200 97 T300 95 T390 96 L390 120 L0 120Z" className="scene-hill-near" />
          <path d="M0 100 Q50 70 100 98 T200 97 T300 95 T390 96" className="scene-hill-edge" />
          <g className="scene-house" transform="translate(24 73) scale(.38)"><path d="M0 20 28 0 56 20V55H0Z" /><path d="M21 55V34H35V55" /></g>
          <g className="scene-pine" transform="translate(90 70) scale(.28)"><path d="M0 48 20 14 40 48Z M6 32 20 0 34 32Z" /><path d="M20 48V62" /></g>
          <g className="scene-pine" transform="translate(314 70) scale(.32)"><path d="M0 48 20 14 40 48Z M6 32 20 0 34 32Z" /><path d="M20 48V62" /></g>
        </g>
        <path d="M0 105 C70 92 107 113 174 101 S286 91 390 104" className="scene-river" />
        <path d="M0 105 C70 92 107 113 174 101 S286 91 390 104" className="scene-river-highlight" />
        <path d="M188 99 L208 94 L209 101 L190 106Z" className="scene-bridge" />
      </g>
    );
  }
  return (
    <g className="scene-scenery">
      <g ref={farDecorRef}><path d="M-40 300 Q100 210 220 295 T560 275 V1100 H-40Z" className="scene-hill-far" /><path d="M-40 300 Q100 210 220 295 T560 275" className="scene-hill-edge" /></g>
      <g ref={nearDecorRef}>
        <path d="M-40 500 Q125 400 250 500 T560 470 V1100 H-40Z" className="scene-hill-near" />
        <path d="M-40 500 Q125 400 250 500 T560 470" className="scene-hill-edge" />
        <g className="scene-pine" transform="translate(30 340)"><path d="M0 90 40 25 80 90Z M8 60 40 0 72 60Z" /><path d="M40 90V118" /></g>
        <g className="scene-pine" transform="translate(96 510) scale(.72)"><path d="M0 90 40 25 80 90Z M8 60 40 0 72 60Z" /><path d="M40 90V118" /></g>
        <g className="scene-pine" transform="translate(446 360) scale(.82)"><path d="M0 90 40 25 80 90Z M8 60 40 0 72 60Z" /><path d="M40 90V118" /></g>
        <g className="scene-pine" transform="translate(468 605) scale(.55)"><path d="M0 90 40 25 80 90Z M8 60 40 0 72 60Z" /><path d="M40 90V118" /></g>
        <g className="scene-house" transform="translate(12 655) scale(.8)"><path d="M0 30 42 0 84 30V82H0Z" /><path d="M32 82V48H52V82" /><rect x="8" y="40" width="15" height="14" /></g>
        <g className="scene-house" transform="translate(405 530) scale(.63)"><path d="M0 30 42 0 84 30V82H0Z" /><path d="M32 82V48H52V82" /><rect x="8" y="40" width="15" height="14" /></g>
      </g>
      <path d="M15 710 C145 665 244 740 520 666 L520 742 C270 811 166 738 0 784Z" className="scene-river" />
      <path d="M15 710 C145 665 244 740 520 666" className="scene-river-highlight" />
      <g className="scene-bridge">
        <path d="M278 687 L453 646 L462 663 L285 706Z" />
        <path d="M302 681 L299 712 M338 672 L336 702 M376 663 L373 690 M414 654 L411 679" />
      </g>
      <g className="scene-flag" transform="translate(458 52)"><path d="M0 0V70" /><path d="M2 5H46L34 20 46 35H2Z" /></g>
    </g>
  );
}

export default function Scene({ sections, activePage, theme, petalsEnabled, petalsControllerRef }) {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const [markerPoints, setMarkerPoints] = useState([]);
  const [visitedThrough, setVisitedThrough] = useState(0);
  const [speechVisible, setSpeechVisible] = useState(true);
  const routeRef = useRef(null);
  const progressMaskRef = useRef(null);
  const farDecorRef = useRef(null);
  const nearDecorRef = useRef(null);
  const walkerPositionRef = useRef(null);
  const speechRef = useRef(null);
  const avatarRef = useRef(null);
  const targetProgressRef = useRef(0);
  const lastProgressRef = useRef(0);
  const directionRef = useRef(1);
  const directionCandidateRef = useRef(1);
  const directionSinceRef = useRef(0);
  const lastFrameRef = useRef(0);
  const parallaxRef = useRef({ far: 0, near: 0 });
  const motionStateRef = useRef("unset");
  const speechTimerRef = useRef(0);
  const scrollStopsRef = useRef([]);
  const visitedRef = useRef(0);
  const activePageRef = useRef(activePage);
  const currentIndex = Math.max(0, sections.findIndex((section) => section.id === activePage));
  const route = mobile ? MOBILE_ROUTE : DESKTOP_ROUTE;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const resize = () => setMobile(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

  useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    const length = path.getTotalLength();
    const points = sections.map((_, index) => {
      const point = path.getPointAtLength(length * index / Math.max(1, sections.length - 1));
      return { x: point.x, y: point.y };
    });
    setMarkerPoints(points);
  }, [mobile, sections]);

  useEffect(() => {
    const scroller = document.getElementById("sc");
    const path = routeRef.current;
    if (!scroller || !path) return undefined;

    let rawPath = MotionPathPlugin.getRawPath(path);
    MotionPathPlugin.cacheRawPathMeasurements(rawPath);
    const routeLength = path.getTotalLength();
    let raf = 0;
    let frameVisible = !document.hidden;

    function refreshStops() {
      const rootRect = scroller.getBoundingClientRect();
      scrollStopsRef.current = sections.map((section) => {
        const node = document.getElementById(section.id);
        if (!node) return 0;
        return node.getBoundingClientRect().top - rootRect.top + scroller.scrollTop;
      });
    }

    function updateTarget(scrollTop) {
      const stops = scrollStopsRef.current;
      if (stops.length < 2) return;
      if (scrollTop <= stops[0]) {
        targetProgressRef.current = 0;
        return;
      }
      let segment = stops.length - 2;
      for (let index = 0; index < stops.length - 1; index += 1) {
        if (scrollTop <= stops[index + 1]) { segment = index; break; }
      }
      const distance = Math.max(1, stops[segment + 1] - stops[segment]);
      const localProgress = Math.max(0, Math.min(1, (scrollTop - stops[segment]) / distance));
      targetProgressRef.current = (segment + localProgress) / (stops.length - 1);
    }

    function scheduleFrame() {
      if (frameVisible && !raf) raf = window.requestAnimationFrame(frame);
    }

    function frame(now) {
      raf = 0;
      if (!frameVisible || document.hidden) return;
      const delta = Math.min(0.05, Math.max(0.001, (now - (lastFrameRef.current || now - 16.7)) / 1000));
      lastFrameRef.current = now;
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = targetProgressRef.current;
      const previous = lastProgressRef.current;
      const damping = 1 - Math.exp(-delta / 0.12);
      const displayed = prefersReduced ? target : previous + (target - previous) * damping;
      lastProgressRef.current = displayed;

      const point = MotionPathPlugin.getPositionOnPath(rawPath, displayed, true);
      if (point && walkerPositionRef.current) {
        const lean = prefersReduced ? 0 : Math.max(-7, Math.min(7, point.angle * 0.1));
        walkerPositionRef.current.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${lean}) scale(${mobile ? 0.42 : 0.85})`);
        if (progressMaskRef.current) {
          const revealLength = Math.max(0.5, routeLength * displayed);
          progressMaskRef.current.setAttribute("stroke-dasharray", `${revealLength} ${routeLength}`);
        }
        if (speechRef.current) {
          const mapWidth = mobile ? 390 : 520;
          const bubbleWidth = mobile ? 170 : 210;
          const preferredX = point.x > mapWidth / 2 ? point.x - bubbleWidth - 12 : point.x + 22;
          speechRef.current.setAttribute("x", Math.max(0, Math.min(mapWidth - bubbleWidth, preferredX)));
          speechRef.current.setAttribute("y", Math.max(mobile ? -34 : -108, point.y - (mobile ? 105 : 218)));
        }
      }

      const velocity = (displayed - previous) / delta;
      const parallaxTarget = prefersReduced ? 0 : Math.max(-12, Math.min(12, -velocity * 14));
      const parallaxEase = 1 - Math.exp(-delta / 0.2);
      parallaxRef.current.far += (parallaxTarget * 0.35 - parallaxRef.current.far) * parallaxEase;
      parallaxRef.current.near += (parallaxTarget - parallaxRef.current.near) * parallaxEase;
      farDecorRef.current?.setAttribute("transform", `translate(${parallaxRef.current.far} 0)`);
      nearDecorRef.current?.setAttribute("transform", `translate(${parallaxRef.current.near} 0)`);
      const currentSection = activePageRef.current;
      const walking = !prefersReduced && Math.abs(velocity) > 0.0014 && currentSection !== "contact";
      const nextMotion = currentSection === "contact" ? "contact" : walking ? "walk" : "idle";
      const index = Math.max(0, sections.findIndex((section) => section.id === currentSection));
      if (index > visitedRef.current) {
        visitedRef.current = index;
        setVisitedThrough(index);
      }
      if (Math.abs(velocity) > 0.0014) {
        const candidate = velocity > 0 ? 1 : -1;
        if (candidate !== directionCandidateRef.current) {
          directionCandidateRef.current = candidate;
          directionSinceRef.current = now;
        } else if (candidate !== directionRef.current && now - directionSinceRef.current >= 150) {
          directionRef.current = candidate;
          avatarRef.current?.face(candidate, prefersReduced);
        }
      }
      if (nextMotion !== motionStateRef.current) {
        motionStateRef.current = nextMotion;
        avatarRef.current?.setMotion(nextMotion, 1, prefersReduced);
        if (prefersReduced && walkerPositionRef.current) {
          gsap.fromTo(walkerPositionRef.current, { opacity: 0.48 }, { opacity: 1, duration: 0.22, overwrite: true });
        }
      }
      if (walking) avatarRef.current?.setWalkSpeed(0.65 + Math.min(1, Math.abs(velocity) * 3));
      scheduleFrame();
    }

    function onScrollUpdate(self) {
      updateTarget(self.scroll());
    }

    function onVisibilityChange() {
      frameVisible = !document.hidden;
      if (!frameVisible) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        lastFrameRef.current = 0;
      } else {
        scheduleFrame();
      }
    }

    refreshStops();
    updateTarget(scroller.scrollTop);
    const trigger = ScrollTrigger.create({
      trigger: scroller,
      scroller,
      start: 0,
      end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
      onUpdate: onScrollUpdate,
      onRefresh: (self) => { refreshStops(); updateTarget(self.scroll()); },
    });
    const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
    resizeObserver.observe(scroller);
    window.addEventListener("resize", refreshStops, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    ScrollTrigger.refresh();
    scheduleFrame();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      trigger.kill();
      resizeObserver.disconnect();
      window.removeEventListener("resize", refreshStops);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [mobile, sections]);

  useEffect(() => {
    if (walkerPositionRef.current && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(walkerPositionRef.current, { opacity: 0.4 }, { opacity: 1, duration: 0.22, overwrite: true });
    }
    if (activePage === "contact") {
      motionStateRef.current = "contact";
      avatarRef.current?.setMotion("contact", 1, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && activePage === "home") avatarRef.current?.wave();
    if (!prefersReduced && activePage === "wins") avatarRef.current?.celebrate();
    window.clearTimeout(speechTimerRef.current);
    const revealFrame = window.requestAnimationFrame(() => {
      setSpeechVisible(true);
      speechTimerRef.current = window.setTimeout(() => setSpeechVisible(false), 4000);
    });
    return () => {
      window.cancelAnimationFrame(revealFrame);
      window.clearTimeout(speechTimerRef.current);
    };
  }, [activePage, currentIndex]);

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  function activateAvatar(x, y, pointerActivation) {
    avatarRef.current?.squish();
    setSpeechVisible(true);
    window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeechVisible(false), 4000);
    if (pointerActivation && petalsEnabled) petalsControllerRef.current?.burst(x, y, 22);
  }

  const currentMessage = SPEECH[activePage] || "Let's keep exploring the portfolio.";

  return (
    <div className={`scene-layer${theme === "dark" ? " scene-layer--dark" : ""}${mobile ? " scene-layer--mobile" : ""}`} aria-label="Walkable portfolio guide">
      <svg className="scene-map" viewBox={mobile ? "0 0 390 120" : "0 0 520 900"} role="group" aria-label="Travel map with one waypoint for every portfolio section" preserveAspectRatio="none">
        <g transform={mobile ? undefined : "translate(0 105) scale(1 .82)"}>
        <Scenery mobile={mobile} farDecorRef={farDecorRef} nearDecorRef={nearDecorRef} />
      <path ref={routeRef} d={route} className="route-underlay" />
        <mask id="guide-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="900">
          <path ref={progressMaskRef} d={route} fill="none" stroke="white" strokeWidth="18" strokeLinecap="round" />
        </mask>
        <path d={route} className="route-dots route-dots--active" mask="url(#guide-route-mask)" />
        {markerPoints.map((point, index) => {
          const section = sections[index];
          if (!section) return null;
          const state = index === currentIndex ? "current" : index <= visitedThrough ? "visited" : "unvisited";
          return (
            <g key={section.id} className={`waypoint waypoint--${state}`} transform={`translate(${point.x} ${point.y})`} role="button" tabIndex="0" aria-label={`${LABELS[section.id] || section.label}: scroll to section`} onClick={(event) => { event.stopPropagation(); scrollToSection(section.id); }} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); scrollToSection(section.id); } }}>
              <circle className="waypoint-hit-area" r={mobile ? 14 : 21} />
              <circle className="waypoint-ring" r={mobile ? 7 : 11} />
              <circle className="waypoint-core" r={mobile ? 4 : 7} />
              <text className="waypoint-label" x={index === currentIndex ? (point.x > (mobile ? 195 : 260) ? (mobile ? -48 : -44) : (mobile ? 48 : 44)) : 0} y={index === currentIndex ? 4 : mobile ? (index % 2 ? -12 : 19) : (index % 2 ? 21 : -18)} textAnchor="middle">{LABELS[section.id] || section.label.toUpperCase()}</text>
            </g>
          );
        })}
        <g ref={walkerPositionRef} className="walker-position">
          <Avatar ref={avatarRef} onActivate={activateAvatar} />
        </g>
        <SpeechBubble ref={speechRef} text={currentMessage} visible={speechVisible} />
        </g>
      </svg>
    </div>
  );
}
