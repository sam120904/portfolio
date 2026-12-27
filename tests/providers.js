// Exercise provider boundaries without paid requests or a real asset.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { v2 as cloudinary } from "cloudinary";
import { emulator } from "../server/firebase.js";
import { media } from "../server/media.js";
import { search } from "../server/search.js";
assert(emulator);
Object.assign(process.env, {
  CLOUDINARY_API_SECRET: "fixture",
  CLOUDINARY_API_KEY: "fixture",
  CLOUDINARY_CLOUD_NAME: "fixture",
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
const result = await search({}, "freight");
assert.equal(result.mode, "Keyword");
assert.equal(result.results[0].title, "CargoGuardian");
console.log("Local concept search OK");
