import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { importDevice, verifyDevice } from "../server/device.js";
import { deviceMessage } from "../shared/device.js";
import { deviceAuthorization } from "../mcp/device.js";

const data = { tool: "list_projects", args: {} };
const uid = "owner";
const forbidden = { httpStatus: 403 };
function device() {
  const { publicKey, privateKey } = generateKeyPairSync("ec", {
    namedCurve: "prime256v1",
  });
  const { x, y } = publicKey.export({ format: "jwk" });
  const code = Buffer.concat(
    [x, y].map((c) => Buffer.from(c, "base64url")),
  ).toString("base64url");
  function proof(time = Date.now()) {
    const nonce = randomUUID();
    const signature = sign(
      "sha256",
      Buffer.from(deviceMessage(time, nonce, data)),
      { key: privateKey, dsaEncoding: "ieee-p1363" },
    );
    return `PortfolioDevice ${time}.${nonce}.${signature.toString("base64url")}`;
  }
  return { code, proof };
}
const pc = device();
function setup() {
  const state = {
    grant: { uid, device: pc.code, created: Date.now() - 86400000, recent: [] },
    user: { disabled: false, tokensValidAfterTime: new Date(0).toISOString() },
  };
  const get = async () => ({ data: () => state.grant });
  const db = {
    doc(path) {
      assert.equal(path, "access/assistant");
      return { get };
    },
    runTransaction: async (fn) => {
      state.beforeCommit?.();
      return fn({
        get,
        update: (_, changes) => Object.assign(state.grant, changes),
      });
    },
  };
  const auth = {
    getUser: async (id) => {
      assert.equal(id, uid);
      return state.user;
    },
  };
  state.check = (proof = pc.proof(), body = data) =>
    verifyDevice(db, auth, uid, proof, body);
  return state;
}
test("a paired device works across days and signatures can only be used once", async () => {
  const state = setup(),
    proof = pc.proof();
  assert.equal(await state.check(proof), uid);
  await assert.rejects(state.check(proof), forbidden);
  assert.equal(await state.check(), uid);
  assert.equal(state.grant.recent.length, 2);
});
test("rejects other devices, modified tools or args, expired and pre-pairing requests", async () => {
  const state = setup();
  await assert.rejects(state.check(device().proof()), forbidden);
  await assert.rejects(
    state.check(pc.proof(), { ...data, tool: "get_experience" }),
    forbidden,
  );
  await assert.rejects(
    state.check(pc.proof(), { ...data, args: { revision: 1 } }),
    forbidden,
  );
  for (const offset of [-120000, 120000])
    await assert.rejects(state.check(pc.proof(Date.now() + offset)), forbidden);
  state.grant.created = Date.now();
  await assert.rejects(state.check(pc.proof(Date.now() - 10000)), forbidden);
  assert.equal(state.grant.recent.length, 0);
});
test("revocation, resetting the owner password and disabling the owner block access", async () => {
  for (const modify of [
    (s) => (s.grant = null),
    (s) => (s.grant.uid = "other"),
    (s) => (s.user.disabled = true),
    (s) => (s.user.tokensValidAfterTime = new Date().toISOString()),
    (s) => (s.beforeCommit = () => (s.grant = null)),
    (s) =>
      (s.beforeCommit = () =>
        (s.grant = { ...s.grant, device: device().code })),
  ]) {
    const state = setup();
    modify(state);
    await assert.rejects(state.check(), forbidden);
  }
});
test("rejects invalid pairing codes and refuses to sign for another server", async () => {
  for (const bad of [null, "", "A".repeat(86), pc.code + "="])
    assert.throws(() => importDevice(bad), { httpStatus: 400 });
  await assert.rejects(
    deviceAuthorization(new URL("https://example.com/api/content"), data),
    /restricted/,
  );
});
