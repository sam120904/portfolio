import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { services, fail } from "./firebase.js";
import { read } from "./store.js";
export function checkFile(input) {
  const { kind, content } = z
    .strictObject({
      kind: z.enum(["image", "document", "resume"]),
      content: z.string().max(3900000),
    })
    .parse(input);
  const match =
    /^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,([a-zA-Z0-9+/]+=*)$/.exec(
      content,
    );
  if (!match) fail(400, "Choose a PNG, JPEG, WebP or PDF.");
  const b = Buffer.from(match[2], "base64");
  const type = match[1].split("/")[1];
  const valid = {
    pdf:
      b.subarray(0, 5).toString() === "%PDF-" &&
      b.subarray(-1024).includes("%%EOF"),
    png: b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
    jpeg: b.subarray(0, 3).toString("hex") === "ffd8ff",
    webp:
      b.subarray(0, 4).toString() === "RIFF" &&
      b.subarray(8, 12).toString() === "WEBP",
  };
  if (
    !valid[type] ||
    b.length > 2900000 ||
    (kind === "resume" && type !== "pdf") ||
    (kind === "image" && type === "pdf")
  )
    fail(400, "Invalid file type or size.");
  return { kind, content, format: type === "jpeg" ? "jpg" : type };
}
export async function media(action, data) {
  const files = services().db.collection("media");
  if (action === "media")
    return (await files.orderBy("created", "desc").limit(100).get()).docs.map(
      (doc) => doc.data(),
    );
  const file = action === "upload" ? checkFile(data) : null;
  const {
    CLOUDINARY_API_SECRET: api_secret,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_CLOUD_NAME: cloud_name,
  } = process.env;
  if (!api_secret || !api_key || !cloud_name)
    fail(503, "Connect Cloudinary before uploading files.");
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  if (file) {
    const ref = files.doc();
    const result = await cloudinary.uploader.upload(file.content, {
      // Dynamic folders store assets independently of the delivery URL.
      asset_folder: "portfolio",
      public_id: "portfolio/" + ref.id,
      resource_type: "image",
      overwrite: false,
      allowed_formats: [file.format],
    });
    const record = {
      id: ref.id,
      kind: file.kind,
      url: result.secure_url,
      publicId: result.public_id,
      bytes: result.bytes,
      format: result.format,
      created: Date.now(),
      version: result.version,
    };
    await ref.create(record);
    return record;
  }
  const ref = files.doc(
    z.strictObject({ id: z.string().regex(/^[A-Za-z0-9]{20}$/) }).parse(data)
      .id,
  );
  const asset = (await ref.get()).data();
  if (!asset) fail(404, "File already removed.");
  for (const kind of ["draft", "live"])
    if (JSON.stringify((await read(kind)).data).includes(asset.url))
      fail(409, "This file is still in use.");
  const result = await cloudinary.uploader.destroy(asset.publicId, {
    invalidate: true,
  });
  if (!["ok", "not found"].includes(result.result))
    fail(502, "Could not remove asset.");
  await ref.delete();
  return { removed: true };
}
