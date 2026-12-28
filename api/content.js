import { randomBytes } from "node:crypto";
import { ZodError, z } from "zod";
import {
  services,
  configured,
  emulator,
  hash,
  authorize,
  fail,
  limit,
} from "../server/firebase.js";
import { read, save } from "../server/store.js";
import { portfolio } from "../src/data/portfolio.js";
import { importDevice } from "../server/device.js";
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const send = (value) => res.end(JSON.stringify(value));
  try {
    if (req.method === "GET") {
      if (new URL(req.url, "https://local").searchParams.has("config"))
        return send({
          configured,
          emulator,
          apiKey: process.env.FIREBASE_WEB_API_KEY,
          projectId: process.env.FIREBASE_PROJECT_ID,
        });
      res.setHeader(
        "Cache-Control",
        "public, max-age=0, s-maxage=30, stale-if-error=3600",
      );
      return send(configured ? (await read("live")).data : portfolio);
    }
    if (req.method !== "POST") fail(405, "Use POST.");
    if (!req.headers["content-type"]?.startsWith("application/json"))
      fail(415, "Expected JSON.");
    if (+req.headers["content-length"] > 4100000)
      fail(413, "Payload too large.");
    const { action, data, revision } = z
      .strictObject({
        action: z.string(),
        data: z.unknown().optional(),
        revision: z.number().int().nonnegative().optional(),
      })
      .parse(req.body);
    if (action === "search") {
      const { search } = await import("../server/search.js");
      return send(await search(req, data));
    }
    const uid = await authorize(req, action === "mcp");
    await limit(req, "editor", 90);
    if (action === "mcp") {
      const { execute } = await import("../server/tools.js");
      return send(await execute(uid, data));
    }
    if (action === "load") return send(await read());
    if (action === "save" || action === "publish")
      return send(await save(uid, revision, data, action));
    if (action === "upload" || action === "remove" || action === "media") {
      const { media } = await import("../server/media.js");
      return send(await media(action, data));
    }
    if (["pending", "approve", "reject"].includes(action)) {
      const ref = services().db.doc("access/pending");
      const item = (await ref.get()).data();
      if (!item || item.uid !== uid || item.created < Date.now() - 900000) {
        if (action === "pending") return send(null);
        fail(409, "Request expired.");
      }
      const { request, tool, changes } = item;
      if (action === "pending")
        return send({ request, tool, changes: JSON.parse(changes) });
      if (request !== data) fail(409, "Request changed. Refresh and review.");
      const result =
        action === "approve"
          ? await save(uid, item.revision, JSON.parse(item.data), tool)
          : null;
      await ref.delete();
      return send(result);
    }
    if (action === "assistantStatus") {
      const grant = (await services().db.doc("access/assistant").get()).data();
      if (grant?.uid !== uid) return send(null);
      if (grant.device) {
        const owner = await services().auth.getUser(uid);
        if (
          owner.disabled ||
          !(Date.parse(owner.tokensValidAfterTime) <= grant.created)
        )
          return send(null);
        return send({ device: grant.device, created: grant.created });
      }
      return send(
        grant.expires > Date.now() ? { expires: grant.expires } : null,
      );
    }
    if (["pair", "grant", "revoke"].includes(action)) {
      const { db } = services();
      const ref = db.doc("access/assistant");
      const pending = db.doc("access/pending");
      if (action === "pair") {
        importDevice(data);
        const created = Date.now();
        await db.runTransaction(async (tx) => {
          const proposal = (await tx.get(pending)).data();
          if (proposal && proposal.created > created - 900000)
            fail(409, "Resolve the pending proposal before pairing.");
          tx.set(ref, { uid, device: data, created, recent: [] });
        });
        return send({ device: data, created });
      }
      const batch = db.batch();
      batch.delete(pending);
      if (action === "revoke") {
        batch.delete(ref);
        await batch.commit();
        return send({ revoked: true });
      }
      const token = "lab_" + randomBytes(32).toString("hex"),
        created = Date.now();
      batch.set(ref, {
        uid,
        digest: hash(token),
        created,
        expires: created + 3600000,
      });
      await batch.commit();
      return send({ token, expires: created + 3600000 });
    }
    fail(400, "Unsupported action.");
  } catch (error) {
    const invalid = error instanceof ZodError;
    res.statusCode = invalid
      ? 400
      : error.httpStatus || (error instanceof RangeError ? 413 : 500);
    if (res.statusCode >= 500)
      console.error("Portfolio API", res.statusCode, error.name);
    send({
      error: invalid
        ? error.issues[0].path.join(".") + " " + error.issues[0].message
        : error.httpStatus
          ? error.message
          : "Service unavailable or content too large. Please try again.",
    });
  }
}
