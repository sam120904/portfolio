import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { emulator, services } from "../server/firebase.js";
import { portfolio } from "../src/data/portfolio.js";
const url = "http://127.0.0.1:5192";
assert(
  emulator &&
    (await fetch(url + "/api/content?config").then((r) => r.json())).emulator,
);
const { auth } = services();
const password = randomBytes(24).toString("hex");
async function fixture(uid) {
  const email = uid + "@example.test";
  try {
    await auth.createUser({ uid, email, password });
  } catch (e) {
    if (e.code !== "auth/uid-already-exists") throw e;
    await auth.updateUser(uid, { password });
  }
  const result = await fetch(
    "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    },
  ).then((r) => r.json());
  assert(result.idToken);
  return { email, token: result.idToken };
}
const user = await fixture(process.env.ADMIN_UID),
  visitor = await fixture("another-user");
async function api(action, data, revision, token = user.token, status = 200) {
  const r = await fetch(url + "/api/content", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: "Bearer " + token,
    },
    body: JSON.stringify({ action, data, revision }),
  });
  const json = await r.json();
  assert.equal(r.status, status, JSON.stringify(json).slice(0, 130));
  return json;
}
await api("load", null, undefined, "invalid", 401);
await api("publish", portfolio, 0, visitor.token, 403);
const rules = await fetch(
  "http://127.0.0.1:18088/v1/projects/demo-engineering-lab/databases/(default)/documents/portfolio/draft",
  { headers: { Authorization: "Bearer " + visitor.token } },
);
assert.equal(rules.status, 403);
const draft = await api("load");
const snapshot = await api("publish", portfolio, draft.revision);
await api("save", portfolio, draft.revision, user.token, 409);
console.log("Access control, security rules, migration and conflicts OK");
const { token } = await api("grant");
await api("publish", portfolio, snapshot.revision, token, 401);
const client = new Client({ name: "test-client", version: "1" });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: ["mcp/server.js"],
    env: { PORTFOLIO_URL: url, PORTFOLIO_TOKEN: token },
  }),
);
async function tool(name, args = {}, error = false) {
  const r = await client.callTool({ name, arguments: args });
  assert.equal(!!r.isError, error, r.content[0].text.slice(0, 200));
  if (!error) return JSON.parse(r.content[0].text);
}
try {
  assert.equal((await client.listTools()).tools.length, 15);
  const current = await tool("list_projects");
  const created = await tool("create_project", {
    revision: current.revision,
    project: {
      name: "Private Canary",
      subtitle: "Test build",
      stack: ["Python"],
    },
  });
  const update = await tool("update_project", {
    revision: created.revision,
    id: created.id,
    changes: { subtitle: "Updated" },
  });
  assert(update.pending);
  const changed = await api("approve", update.request);
  assert.equal(
    (await tool("get_project", { id: created.id })).result.subtitle,
    "Updated",
  );
  const edits = await api("load");
  await api("publish", edits.data, changed.revision);
  assert(
    !(await fetch(url + "/api/content").then((r) => r.text())).includes(
      "Private Canary",
    ),
  );
  assert(!(await api("search", "Canary projects")).results.length);
  await tool(
    "delete_project",
    { revision: changed.revision + 1, id: created.id, confirmName: "wrong" },
    true,
  );
  const remove = await tool("delete_project", {
    revision: changed.revision + 1,
    id: created.id,
    confirmName: "Private Canary",
  });
  assert.equal((await api("pending")).request, remove.request);
  await api("approve", remove.request);
  assert.equal((await tool("list_projects")).result.length, 5);
  await api("revoke");
  await tool("list_projects", {}, true);
  console.log("MCP stdio, CRUD, draft privacy and revocation OK");
} finally {
  await client.close();
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const shot = (name) => p.screenshot({ path: "dist/" + name + ".png" });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  p.on("dialog", (d) => d.accept());
  await p.goto(url + "/admin");
  await p.getByLabel("Email").fill(user.email);
  await p.getByLabel("Password").fill(password);
  await click("Sign in");
  await p.locator(".overview").waitFor();
  await shot("studio");
  await p.reload();
  await p.locator(".overview").waitFor();
  await click("Profile & hero");
  await p.getByLabel("Short introduction").fill("Emulator draft preview");
  await click("Save draft");
  await p.getByText("Draft saved.", { exact: false }).waitFor();
  await click("Preview");
  await p.getByText("Emulator draft preview").waitFor();
  await click("Exit preview ×");
  await click("Projects");
  await click("Add project");
  await p.locator("summary").last().click();
  await p
    .locator("details[open]")
    .first()
    .getByLabel("Name", { exact: true })
    .first()
    .fill("New experiment");
  await p.getByLabel("Subtitle", { exact: true }).last().fill("Content test");
  await click("Save draft");
  await p.waitForTimeout(850);
  console.log("Project save:", await p.locator(".notice").textContent());
  assert(
    (await api("load")).data.projects.some((x) => x.name === "New experiment"),
  );
  await click("Sign out");
  await p.getByLabel("Password").waitFor();
  console.log("Dashboard login, persistence, editing, preview and logout OK");
  await api("publish", portfolio, (await api("load")).revision);
  for (const width of [1440, 768, 390, 320]) {
    await p.setViewportSize({ width, height: width >= 1000 ? 900 : 844 });
    await p.emulateMedia({
      colorScheme: width === 390 ? "dark" : "light",
      reducedMotion: "reduce",
    });
    await p.goto(url + "/#home");
    await p.locator("#home-title").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(600);
    await shot("home" + width);
    await click("Search portfolio");
    await click("Which projects use Python?");
    await p.locator(".match").first().waitFor();
    assert.equal(await p.locator(".match").count(), 2);
    if (width === 390) await shot("search");
    await p.locator(".match").first().click();
    await p.waitForTimeout(350);
    assert.equal(await p.locator(".project-wrap").count(), 5);
    assert.equal(await p.locator(".suit-scene").count(), 9);
    console.log("Public, search & guide OK", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
