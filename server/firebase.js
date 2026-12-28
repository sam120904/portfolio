import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { verifyDevice } from "./device.js";
const env = process.env;
export const emulator =
  !env.VERCEL &&
  env.FIREBASE_PROJECT_ID === "demo-engineering-lab" &&
  env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:18088" &&
  env.FIREBASE_AUTH_EMULATOR_HOST === "127.0.0.1:9099";
export const configured = Boolean(
  env.FIREBASE_PROJECT_ID &&
  env.ADMIN_UID &&
  env.FIREBASE_WEB_API_KEY &&
  (emulator ||
    (env.FIREBASE_SERVICE_ACCOUNT &&
      !env.FIRESTORE_EMULATOR_HOST &&
      !env.FIREBASE_AUTH_EMULATOR_HOST)),
);
export function fail(status, message) {
  throw Object.assign(new Error(message), { httpStatus: status });
}
export function services() {
  if (!configured)
    fail(503, "Set up Firebase and the administrator UID first.");
  const app =
    getApps()[0] ||
    initializeApp({
      projectId: env.FIREBASE_PROJECT_ID,
      ...(emulator
        ? {}
        : { credential: cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT)) }),
    });
  return { db: getFirestore(app), auth: getAuth(app) };
}
export const hash = (s) => createHash("sha256").update(s).digest("hex");
export async function authorize(req, allowAssistant = false) {
  const { db, auth } = services();
  if (req.headers.authorization?.startsWith("PortfolioDevice ")) {
    if (!allowAssistant || req.body?.action !== "mcp")
      fail(401, "Owner sign-in required.");
    return verifyDevice(
      db,
      auth,
      env.ADMIN_UID,
      req.headers.authorization,
      req.body.data,
    );
  }
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) fail(401, "Please sign in.");
  if (allowAssistant && token.startsWith("lab_")) {
    const grant = (await db.doc("access/assistant").get()).data();
    if (
      grant?.digest !== hash(token) ||
      grant.uid !== env.ADMIN_UID ||
      !Number.isSafeInteger(grant.expires) ||
      grant.expires <= Date.now()
    )
      fail(403, "Assistant access expired or revoked.");
    const user = await auth.getUser(grant.uid);
    if (user.disabled || Date.parse(user.tokensValidAfterTime) > grant.created)
      fail(403, "Access revoked.");
    return grant.uid;
  }
  let identity;
  try {
    identity = await auth.verifyIdToken(token, true);
  } catch {
    fail(401, "Please sign in again.");
  }
  if (identity.uid !== env.ADMIN_UID)
    fail(403, "This account cannot manage the portfolio.");
  return identity.uid;
}
export async function limit(req, scope, max, period = 60000) {
  const now = Date.now(),
    ip = process.env.VERCEL
      ? req.headers["x-vercel-forwarded-for"] || req.headers["x-real-ip"]
      : req.socket?.remoteAddress;
  const id = hash(scope + "-" + (scope === "budget" ? "all" : ip || "local"));
  const { db } = services();
  const ref = db.doc("limits/" + id);
  await db.runTransaction(async (tx) => {
    const last = (await tx.get(ref)).data();
    const count = last?.until > now ? last.count : 0;
    if (count >= max) fail(429, "Too many requests. Try again later.");
    tx.set(ref, { count: count + 1, until: count ? last.until : now + period });
  });
}
