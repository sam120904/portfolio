import test from "node:test";
import assert from "node:assert/strict";
import { portfolio } from "../src/data/portfolio.js";
import { validate, published } from "../shared/content.js";
import { rank, documents } from "../shared/search.js";
import { checkFile } from "../server/media.js";
import handler from "../api/content.js";
test("import preserves collections and strips drafts", () => {
  const p = validate(portfolio);
  assert.deepEqual(p, portfolio);
  assert.equal(p.projects.length, 5);
  p.projects[0].status = "draft";
  assert.equal(published(p).projects.length, 4);
  assert(!documents(p).some((x) => x.title === "CargoGuardian"));
});
test("unsafe links, duplicate IDs and unexpected fields fail", () => {
  for (const mutate of [
    (p) => (p.projects[1].id = "cargo"),
    (p) => (p.admin = true),
    (p) => (p.identity.resume = "javascript:alert(1)"),
    (p) => (p.contact[0].href = "//test"),
    (p) => (p.education = []),
  ]) {
    const p = structuredClone(portfolio);
    mutate(p);
    assert.throws(() => validate(p));
  }
});
test("upload rejects mismatched data and oversized files", () => {
  assert.throws(() =>
    checkFile({ kind: "image", content: "data:image/png;base64,YWJj" }),
  );
  assert.throws(() =>
    checkFile({ kind: "resume", content: "A".repeat(3900001) }),
  );
});
test("anonymous edits denied", async () => {
  const res = { setHeader() {}, end() {} };
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: { action: "publish", data: portfolio },
    },
    res,
  );
  assert([401, 503].includes(res.statusCode));
});
const rows = documents(portfolio);
for (const [query, expected] of [
  [
    "Show me Samarth's AI and machine learning projects",
    ["HyGrow", "YOLOv8 Object Detection", "NeuroWell"],
  ],
  ["Which projects use Python?", ["YOLOv8 Object Detection", "FoodSaver"]],
  [
    "Find projects involving computer vision",
    ["YOLOv8 Object Detection", "HyGrow"],
  ],
  ["What experience does Samarth have with databases?", ["AlgoBorne"]],
  ["Show me projects built with React", ["HyGrow"]],
  [
    "What hackathons has he participated in?",
    ["HackVeda 2026", "Hack Heist 2025"],
  ],
  ["Find projects related to IoT", ["CargoGuardian", "HyGrow", "NeuroWell"]],
  ["Freight projects", ["CargoGuardian"]],
  ["Agriculture projects", ["HyGrow"]],
  ["Food donation projects", ["FoodSaver"]],
  ["Wellbeing projects", ["NeuroWell"]],
  ["Internships", ["AlgoBorne"]],
  ["Where has Samarth worked?", ["Espire Infolabs", "AlgoBorne"]],
  ["Quantum physics projects", []],
]) {
  test(query, () => {
    const names = rank(rows, query).map((r) => r.title);
    if (!expected.length) assert.equal(names.length, 0);
    for (const x of expected) assert(names.includes(x), JSON.stringify(names));
  });
}
