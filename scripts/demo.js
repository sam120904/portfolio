import { randomBytes } from "node:crypto";
import { services, emulator } from "../server/firebase.js";
if (!emulator || process.env.ADMIN_UID !== "studio-owner")
  throw Error("This script is restricted to the local demo emulator.");
const { auth } = services();
const email = "studio-owner@example.test",
  uid = "studio-owner",
  password = randomBytes(18).toString("base64url");
try {
  await auth.createUser({ uid, email, password });
} catch (e) {
  if (e.code !== "auth/uid-already-exists") throw e;
  await auth.updateUser(uid, { password });
}
console.log("Local emulator only. Sign in with", email, "and", password);
