import { z } from "zod";
import { fail, configured, hash, services, limit } from "./firebase.js";
import { read } from "./store.js";
import { portfolio } from "../src/data/portfolio.js";
import { asText, documents, rank } from "../shared/search.js";
const intents = {
  projects: "Show applications he built and shipped, demos or source code",
  experience:
    "Where has he worked, responsibilities at previous jobs and internships",
  skills: "Languages, frameworks, tools and technologies he knows",
  wins: "Hackathon awards, contests and competitions",
  certificates: "Verified credentials, training badges and courses",
  education: "Which college, academic background and graduation date",
};
const model = "text-embedding-3-small";
async function embed(input) {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.OPENAI_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, dimensions: 256, input }),
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw Error("Embedding service unavailable");
  return (await res.json()).data.map((x) => x.embedding);
}
let localWindow = 0,
  localRequests = 0;
export async function search(req, data) {
  const q = z.string().trim().min(2).max(180).parse(data);
  if (configured) await limit(req, "search", 24);
  else {
    if (Date.now() > localWindow) {
      localWindow = Date.now() + 60000;
      localRequests = 0;
    }
    if (++localRequests > 120) fail(429, "Try again later.");
  }
  const live = configured ? (await read("live")).data : portfolio;
  const rows = documents(live);
  if (configured && process.env.OPENAI_API_KEY) {
    try {
      await limit(req, "budget", 300, 86400000);
      const ref = services().db.doc("search/current");
      const input = [
        ...Object.values(intents),
        ...rows.map((x) => asText(x).slice(0, 1400)),
      ];
      const key = hash(JSON.stringify([model, input]));
      const index = (await ref.get()).data();
      let vectors;
      if (index?.key === key) vectors = JSON.parse(index.vectors);
      else {
        vectors = await embed(input);
        const serialized = JSON.stringify(vectors);
        if (serialized.length < 900000)
          await ref.set({ key, vectors: serialized });
      }
      const [query] = await embed([q]);
      const scores = vectors.map((v) =>
        v.reduce((s, n, i) => s + n * query[i], 0),
      );
      const headings = Object.keys(intents);
      const categories = scores.splice(0, headings.length);
      const best = Math.max(...categories);
      const intent = best > 0.36 ? headings[categories.indexOf(best)] : "";
      return { mode: "Hybrid", results: rank(rows, q, scores, intent) };
    } catch (error) {
      console.warn("Semantic search unavailable", error.name);
    }
  }
  return { mode: "Keyword", results: rank(rows, q) };
}
