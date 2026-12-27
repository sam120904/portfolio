import { useLayoutEffect, useRef, useState } from "react";
import { sizeCanvas } from "./cinematic";
import { drawScene, sceneDuration } from "./suitEffects";
import "./suitScene.css";

const lines = {
  about: [
    ["lasers", "Samarth builds AI. I do the field testing."],
    ["reactor", "He runs on curiosity. I run on this."],
    ["scan", "See those numbers? Every one has a story."],
  ],
  experience: [
    ["shield", "Samarth builds APIs. I guard the endpoints."],
    ["lasers", "27 API route handlers at AlgoBorne. Busy skies."],
    ["reactor", "At Espire, the models go to work."],
  ],
  skills: [
    ["lasers", "Pick a skill. I’ll bring the sparks."],
    ["duel", "Python and C++. That’s a one-two punch."],
    ["reactor", "Training a model? You can borrow my reactor."],
  ],
  wins: [
    ["duel", "50+ teams at Hack Heist. We made the podium."],
    ["reactor", "First at HackVeda. In under 24 hours."],
    ["shield", "Two podiums. Want to see the proof?"],
  ],
  education: [
    ["scan", "Computer science, class of 2027. I checked."],
    ["shield", "Campus in Ghaziabad. I’ll take the roof."],
    ["lasers", "Four years of engineering. Still no flight class."],
  ],
  learning: [
    ["duel", "Daily C++ drills. My turn to practice."],
    ["shield", "MERN is at 25%. Still training."],
    ["scan", "Next up, data science with Python."],
  ],
  certificates: [
    ["scan", "Two AWS badges. I checked both."],
    ["shield", "Cybersecurity and privacy. My kind of course."],
    ["lasers", "Each credential has a link. Take a look."],
  ],
  contact: [
    ["salute", "Got a project in mind? Send it our way."],
    ["reactor", "Looking for an intern? I know a guy."],
    ["scan", "Grab his résumé. I’ll keep the lab open."],
  ],
};

const projectLines = {
  CargoGuardian: [
    ["reactor", "CargoGuardian tracks the load. I’ll clear the route."],
    ["shield", "GPS and weight sensors. This cargo has backup."],
    ["scan", "RFID cut verification time by 40%. Check the notes."],
  ],
  HyGrow: [
    ["scan", "HyGrow spots sick leaves. Try the live demo."],
    ["lasers", "Six sensor readings. Keep an eye on the roots."],
    ["reactor", "Want the AI code? Open HyGrow’s project notes."],
  ],
  YOLOv8: [
    ["lasers", "YOLOv8 spots objects. Target acquired."],
    ["duel", "Let’s see if it can track a moving target."],
    ["scan", "Samarth trained this one in a Jupyter notebook."],
  ],
  FoodSaver: [
    ["shield", "FoodSaver gets surplus food to NGOs."],
    ["salute", "Restaurants post. Volunteers claim. Food moves."],
    ["scan", "Django keeps track of who claimed what."],
  ],
  NeuroWell: [
    ["salute", "NeuroWell tracks wellbeing. Take a breather."],
    ["scan", "Blynk brings biosensor data into the app."],
    ["reactor", "My suit has sensors too. Want a reading?"],
  ],
};

const skills = {
  Python: ["scan", "Python. My pick for teaching a machine to see."],
  JavaScript: ["lasers", "JavaScript fires every shot you see here."],
  TypeScript: ["shield", "TypeScript caught that before takeoff."],
  React: ["reactor", "React powers this page. I brought my own power."],
  "Next.js": ["salute", "Next.js flew with Samarth on AlgoMS."],
  "Node.js": ["reactor", "Node.js connects HyGrow to its models."],
  Django: ["shield", "Django’s on duty behind FoodSaver."],
  "REST APIs": ["lasers", "Request sent. Here comes the response."],
  PostgreSQL: ["shield", "PostgreSQL. Keep those tenants isolated."],
  "Machine Learning": ["duel", "Train. Test. Try again. My kind of routine."],
  "Computer Vision": ["lasers", "Computer vision online. I see the target."],
  "Hugging Face": ["scan", "HyGrow’s plant models live on Hugging Face."],
  "Google Gemini": ["salute", "Gemini helps HyGrow answer farming questions."],
  MCP: ["scan", "MCP connects AI to tools. Can it run my suit?"],
  AWS: ["reactor", "AWS EC2 for staging. Boot jets for launch."],
};

const previews = { reactor: 2.17, lasers: 1.56, duel: 2.24, shield: 1.57, scan: 1.9, salute: 2.35 };

export default function SuitScene({ section, project, skill, title }) {
  const canvas = useRef(null);
  const [index, setIndex] = useState(0);
  const reply = Object.hasOwn(skills,skill) && skills[skill];
  const key = new Map([["cargo","CargoGuardian"],["hygrow","HyGrow"],["yolo","YOLOv8"],["food","FoodSaver"],["neuro","NeuroWell"]]).get(project);
  const dialogue = reply
    ? [reply, ...lines.skills.filter(([action]) => action !== reply[0]).slice(0, 2)]
    : lines[section] ?? projectLines[key]?.map(([action,text])=>[action,text.replace(key,()=> title || key)]) ?? [["scan",title || "Scanning projects."],["reactor","Systems online."],["lasers","Ready for the next build."]];
  const [move, line] = dialogue[index];

  useLayoutEffect(() => {
    const element = canvas.current;
    const page = element.closest(".page");
    const root = element.closest(".site-scroll");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let surface, frame, start, visible = false, time = 0;

    function paint() {
      if (!surface?.w || !surface.h) return;
      drawScene(surface, move, section, time, document.documentElement.dataset.theme === "dark");
    }

    function tick(now) {
      time = Math.min(sceneDuration, Math.max(0, (now - start) / 1000));
      paint();
      if (time < sceneDuration) frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      const playing = visible && !document.hidden;
      page.toggleAttribute("data-speaking", playing);
      if (!playing) return;
      time = motion.matches ? previews[move] : 0;
      paint();
      if (!motion.matches) {
        start = performance.now() + 240;
        frame = requestAnimationFrame(tick);
      }
    }

    const resize = new ResizeObserver(() => {
      surface = sizeCanvas(element, 2);
      paint();
    });
    resize.observe(element);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .5;
      sync();
    }, { root, rootMargin: "-76px 0px 0px", threshold: .5 });
    visibility.observe(element);
    const palette = new MutationObserver(paint);
    palette.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      page.removeAttribute("data-speaking");
      resize.disconnect();
      visibility.disconnect();
      palette.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [move, section, index]);

  return (
    <button type="button" className="suit-scene" onClick={event => {
      event.stopPropagation();
      setIndex(current => (current + 1) % dialogue.length);
    }}>
      <span className="suit-speech">
        <span aria-live="polite" aria-atomic="true">{line}</span>
        <span className="suit-next">Next move <span aria-hidden="true">→</span></span>
      </span>
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
}
