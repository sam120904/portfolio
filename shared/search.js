const terms = (s) => s.toLowerCase().match(/[\w+#]+(?:\.\w+)*/g) || [];
const filler = new Set(
  terms(
    "what how where which do did have has does is the of find show list tell me his her he she uses using use used with built in a an are samarth sharma s involving related to and on for about my projects project skills skill experience work worked job jobs participated certifications education",
  ),
);
const groups = [
  [
    "ai",
    "ml",
    "machine learning",
    "cnn",
    "computer vision",
    "yolov8",
    "gemini",
    "llm",
    "neural",
    "object detection",
    "artificial intelligence",
  ],
  [
    "computer vision",
    "vision",
    "detection",
    "cnn",
    "yolov8",
    "image recognition",
  ],
  ["iot", "internet of things", "esp32", "rfid", "sensors", "biosensor"],
  ["database", "databases", "postgresql", "sqlite", "firestore", "sql"],
  [
    "hackathons",
    "hackathon",
    "podium",
    "hackveda",
    "hack heist",
    "competitions",
  ],
  ["react", "react.js", "reactjs"],
  ["node.js", "nodejs"],
  ["cloud", "aws", "ec2"],
  ["api", "apis", "rest"],
  ["frontend", "ui", "interfaces"],
  ["cargo", "freight", "logistics", "shipment", "shipments"],
  ["hydroponic", "hydroponics", "agriculture", "farm", "farming"],
  ["wellness", "mental health", "wellbeing"],
  ["redistribution", "food waste", "surplus food", "food donation"],
  ["intern", "internships", "internship", "trainee"],
];
export function documents(p) {
  const rows = [];
  function add(section, title, detail, tags = [], extra = {}) {
    rows.push({ section, title, detail, tags, ...extra });
  }
  for (const x of p.projects)
    if (x.status === "published")
      add(
        "projects",
        x.shortName || x.name,
        [x.subtitle, x.description, ...(x.bullets || [])]
          .filter(Boolean)
          .join(" "),
        [...x.stack, ...x.tags],
        { image: x.thumbnail, anchor: "work-" + x.id },
      );
  for (const x of p.experience)
    add(
      "experience",
      x.company,
      x.role + " · " + x.period + ". " + x.bullets.join(" "),
    );
  for (const x of p.skills)
    add("skills", x.category, x.description || x.items.join(" · "), x.items);
  for (const x of p.education)
    add(
      "education",
      x.college,
      x.degree + " · " + x.period + " " + x.description,
    );
  for (const x of p.hackathons)
    add("wins", x.name, x.result + ". " + x.details, x.tags);
  for (const x of p.awards)
    add("certificates", x.title, x.issuer + " · " + x.date);
  for (const x of p.learningLog) add("learning", x.title, x.detail);
  add("about", p.identity.name, p.identity.summary.join(" "), p.identity.focus);
  return rows;
}
const asText = (d) =>
  [d.title, d.detail, ...d.tags].join(" ").toLowerCase();
export function rank(rows, query) {
  const q = query.toLowerCase(),
    tokens = [...new Set(terms(q).filter((w) => !filler.has(w)))];
  const target = /\bprojects?\b/.test(q)
    ? "projects"
    : /hackathon|competition/.test(q)
      ? "wins"
      : /\b(experience|internships?|worked|jobs?)\b/.test(q)
        ? "experience"
        : /certificat/.test(q)
          ? "certificates"
          : /education/.test(q)
            ? "education"
            : /skills?/.test(q)
              ? "skills"
              : "";
  const has = (s, w) =>
    w.includes(" ") ? s.includes(w) : terms(s).includes(w);
  const related = groups.filter((g, i) =>
    i === 0
      ? /\b(ai|ml|machine learning|artificial intelligence)\b/.test(q)
      : g.some((w) => has(q, w)),
  );
  const exactTech = [
    ...new Set(rows.flatMap((r) => r.tags).map((t) => t.toLowerCase())),
  ].filter(
    (t) =>
      has(q, t) && !["machine learning", "computer vision", "iot"].includes(t),
  );
  return rows
    .map((r) => {
      const body = asText(r);
      if (target === "projects" && r.section !== target) return null;
      if (
        target === "projects" &&
        exactTech.length &&
        !exactTech.some((t) => has(body, t))
      )
        return null;
      const matches = tokens.filter((w) => has(body, w));
      const concepts = related.filter((g) => g.some((w) => has(body, w)));
      if (
        !matches.length &&
        !concepts.length &&
        (tokens.length || !target || r.section !== target)
      )
        return null;
      const score =
        matches.length * 4 +
        concepts.length * 2 +
        (target === r.section ? 5 : 0) +
        (r.section === "projects" ? 0.4 : 0);
      const highlight = r.tags.filter(
        (t) =>
          matches.some((w) => has(t.toLowerCase(), w)) ||
          concepts.some((g) => g.some((w) => has(t.toLowerCase(), w))),
      );
      const sentences = r.detail.split(/(?<=\.)\s+/);
      const detail =
        sentences.find(
          (s) =>
            matches.some((w) => has(s.toLowerCase(), w)) ||
            concepts.some((g) => g.some((w) => has(s.toLowerCase(), w))),
        ) || sentences[0];
      return { ...r, detail, highlight, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}
