// Exercise provider boundaries without paid requests or a real asset.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { v2 as cloudinary } from "cloudinary";
import { services, emulator } from "../server/firebase.js";
import { media } from "../server/media.js";
import { search } from "../server/search.js";
assert(emulator);
const { db } = services();
Object.assign(process.env, {
  CLOUDINARY_API_SECRET: "fixture",
  CLOUDINARY_API_KEY: "fixture",
  CLOUDINARY_CLOUD_NAME: "fixture",
  OPENAI_API_KEY: "fixture",
});
cloudinary.uploader.upload = async (content, options) => {
  assert.equal(options.asset_folder, "portfolio");
  assert.match(options.public_id, /^portfolio\/[a-zA-Z0-9]{20}$/);
  assert.equal(options.overwrite, false);
  assert(content.startsWith("data:application/pdf;"));
  return {
    secure_url: "https://example.test/test.pdf",
    public_id: options.public_id,
    format: "pdf",
    bytes: 123,
    version: 1,
  };
};
cloudinary.uploader.destroy = async () => ({ result: "ok" });
const file = await media("upload", {
  kind: "resume",
  content:
    "data:application/pdf;base64," +
    readFileSync("public/Samarth_Sharma_Resume_Updated.pdf").toString("base64"),
});
assert((await media("media")).some((f) => f.id === file.id));
await media("remove", { id: file.id });
console.log("Cloudinary adapter OK with stubbed provider");
const ref = db.doc("search/current");
await ref.delete();
const original = globalThis.fetch;
let batches = 0;
globalThis.fetch = async (url, opts) => {
  if (url !== "https://api.openai.com/v1/embeddings")
    return original(url, opts);
  const { input } = JSON.parse(opts.body);
  if (input.length > 1) batches++;
  return {
    ok: true,
    json: async () => ({
      data: input.map((s) => ({
        embedding: s.includes("cargo") || s === "freight" ? [1, 0] : [0, 1],
      })),
    }),
  };
};
try {
  for (let i = 0; i < 2; i++) {
    const result = await search({}, "freight");
    assert.equal(result.mode, "Hybrid");
    assert.equal(result.results[0].title, "CargoGuardian");
  }
  assert.equal(batches, 1);
  globalThis.fetch = async (url, ...args) =>
    url === "https://api.openai.com/v1/embeddings"
      ? { ok: false }
      : original(url, ...args);
  assert.equal((await search({}, "Python")).mode, "Keyword");
  console.log(
    "Hybrid retrieval, vector cache and fallback OK with stubbed embeddings",
  );
} finally {
  globalThis.fetch = original;
  await ref.delete();
}
