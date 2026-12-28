import { createPublicKey, verify } from "node:crypto";
import { deviceMessage } from "../shared/device.js";

const windowMs = 90_000;
const format = /^PortfolioDevice (\d{13})\.([0-9a-f-]{36})\.([\w-]{86})$/;
function deny(
  message = "Device not authorized. Check pairing in Portfolio Studio.",
) {
  throw Object.assign(new Error(message), { httpStatus: 403 });
}

export function importDevice(code) {
  try {
    if (typeof code !== "string" || !/^[\w-]{86}$/.test(code)) throw Error();
    const point = Buffer.from(code, "base64url");
    if (point.length !== 64 || point.toString("base64url") !== code)
      throw Error();
    return createPublicKey({
      key: {
        kty: "EC",
        crv: "P-256",
        x: point.subarray(0, 32).toString("base64url"),
        y: point.subarray(32).toString("base64url"),
      },
      format: "jwk",
    });
  } catch {
    throw Object.assign(new Error("Invalid Windows pairing code."), {
      httpStatus: 400,
    });
  }
}

export async function verifyDevice(db, auth, uid, authorization, data) {
  const match = format.exec(authorization);
  if (!match) deny();
  const time = Number(match[1]),
    nonce = match[2];
  if (Math.abs(Date.now() - time) > windowMs)
    deny("Check your PC clock and retry.");
  const ref = db.doc("access/assistant");
  const grant = (await ref.get()).data();
  if (
    !grant?.device ||
    grant.uid !== uid ||
    !Number.isSafeInteger(grant.created) ||
    time < grant.created
  )
    deny();
  const valid = verify(
    "sha256",
    Buffer.from(deviceMessage(time, nonce, data)),
    { key: importDevice(grant.device), dsaEncoding: "ieee-p1363" },
    Buffer.from(match[3], "base64url"),
  );
  if (!valid) deny();
  const user = await auth.getUser(uid);
  if (
    user.disabled ||
    !(Date.parse(user.tokensValidAfterTime) <= grant.created)
  )
    deny();

  // A single bounded record prevents replay across concurrent Vercel instances.
  // Recheck the grant in case the owner revoked or replaced it mid-request.
  await db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    const now = Date.now();
    if (
      current?.device !== grant.device ||
      current.uid !== uid ||
      current.created !== grant.created ||
      Math.abs(now - time) > windowMs
    )
      deny();
    const recent = (current.recent || []).filter(
      (r) => r.time >= now - windowMs,
    );
    if (recent.some((r) => r.nonce === nonce))
      deny("Request already processed.");
    if (recent.length >= 360) deny("Please wait before retrying.");
    tx.update(ref, { recent: [...recent, { time, nonce }] });
  });
  return uid;
}
