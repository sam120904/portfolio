import { z } from "zod";
import { configured, fail, limit } from "./firebase.js";
import { read } from "./store.js";
import { portfolio } from "../src/data/portfolio.js";
import { documents, rank } from "../shared/search.js";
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
  return { mode: "Keyword", results: rank(documents(live), q) };
}
