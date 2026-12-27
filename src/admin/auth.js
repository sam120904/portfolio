import { initializeApp } from "@firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "@firebase/auth";
let auth;
export async function connect(listener) {
  const response = await fetch("/api/content?config");
  if (!response.ok) throw Error("Studio service unavailable. Try again in a moment.");
  const config = await response.json();
  if (!config.configured)
    throw Error(
      "Connect Firebase Authentication and Firestore to enable this workspace. See SETUP.md.",
    );
  if (!auth) {
    auth = getAuth(
      initializeApp({ apiKey: config.apiKey, projectId: config.projectId }),
    );
    if (import.meta.env.DEV && config.emulator)
      connectAuthEmulator(auth, "http://127.0.0.1:9099", {
        disableWarnings: true,
      });
  }
  return onAuthStateChanged(auth, listener);
}
export const login = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);
export const logout = () => signOut(auth);
export async function call(action, data, revision) {
  const token = await auth.currentUser.getIdToken();
  const response = await fetch("/api/content", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, data, revision }),
  });
  if (!response.headers.get("content-type")?.includes("application/json")) throw Error("Studio service unavailable. No changes confirmed.");
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
