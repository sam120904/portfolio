import test from "node:test";
import assert from "node:assert/strict";

// Isolated test process. Never load a real service account or create test users.
Object.assign(process.env, {
  FIREBASE_PROJECT_ID: "demo-engineering-lab",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:18088",
  FIREBASE_WEB_API_KEY: "demo",
  ADMIN_UID: "studio-owner",
});
delete process.env.VERCEL;
const { authorize, services, emulator } = await import("../server/firebase.js");
const { default: handle } = await import("../api/content.js");
assert(emulator);
const { auth } = services();

test("a device credential cannot call any dashboard action", async () => {
  for (const action of [
    "pair",
    "grant",
    "assistantStatus",
    "revoke",
    "load",
    "save",
    "publish",
    "approve",
    "reject",
    "pending",
    "media",
    "upload",
    "remove",
  ]) {
    const response = { setHeader() {}, end() {} };
    await handle(
      {
        method: "POST",
        body: { action },
        headers: {
          "content-type": "application/json",
          authorization: "PortfolioDevice test",
        },
      },
      response,
    );
    assert.equal(response.statusCode, 401, action);
  }
});

test("only the configured UID passes the owner check, after revocation verification", async (t) => {
  t.mock.method(auth, "verifyIdToken", async (id, checkRevoked) => {
    assert.equal(checkRevoked, true);
    if (id === "expired") throw Error("expired");
    return { uid: id };
  });
  const request = (token) => ({
    headers: { authorization: "Bearer " + token },
  });
  assert.equal(await authorize(request("studio-owner")), "studio-owner");
  await assert.rejects(authorize(request("expired")), { httpStatus: 401 });
  await assert.rejects(authorize(request("other")), { httpStatus: 403 });
});

test("a signed-in non-owner cannot open the editor, use MCP or manage access", async (t) => {
  t.mock.method(auth, "verifyIdToken", async () => ({ uid: "another-user" }));
  for (const action of [
    "load",
    "media",
    "upload",
    "remove",
    "save",
    "publish",
    "mcp",
    "grant",
    "pair",
    "assistantStatus",
    "revoke",
    "pending",
    "approve",
    "reject",
  ]) {
    const response = { setHeader() {}, end() {} };
    await handle(
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer other",
        },
        body: { action },
      },
      response,
    );
    assert.equal(response.statusCode, 403, action);
  }
});
