import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UserRound,
  Boxes,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Medal,
  Award,
  BookOpen,
  Mail,
  FileText,
  History,
  Images,
  Eye,
  LogOut,
  Bot,
  ArrowUpRight,
  Settings2,
} from "lucide-react";
import { login, logout, connect, call } from "./auth";
import { validate, published } from "../../shared/content";
import Fields from "./Fields";
import LabMark from "../components/LabMark";
import App from "../App";
import "./admin.css";
const pages = {
  Overview: [LayoutDashboard],
  "Profile & hero": [UserRound, "identity"],
  About: [FileText, "stats", "legacyStats"],
  Projects: [Boxes, "projects"],
  Skills: [Code2, "skills", "legacySkillGroups", "petalSkillWords"],
  Experience: [BriefcaseBusiness, "experience"],
  Education: [GraduationCap, "education"],
  Achievements: [Medal, "hackathons"],
  Certifications: [Award, "awards"],
  "Learning log": [BookOpen, "learningLog"],
  "Contact & files": [Mail, "contact", "documents"],
  "Copy & SEO": [Settings2, "seo", "quotes", "copy"],
  Media: [Images],
  Assistant: [Bot],
};
export default function Admin() {
  const [account, set] = useState(undefined),
    [message, error] = useState("");
  useEffect(() => {
    let active = true,
      off;
    connect((u) => {
      if (active) set(u);
    })
      .then((unsubscribe) => {
        off = unsubscribe;
        if (!active) off();
      })
      .catch((e) => error(e.message));
    return () => {
      active = false;
      off?.();
    };
  }, []);
  if (account) return <Dashboard key={account.uid} account={account} />;
  return (
    <main className="cms login">
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.target);
          try {
            await login(form.get("email"), form.get("password"));
          } catch {
            error("Sign-in failed. Check your credentials or try again later.");
          }
        }}
      >
        <LabMark />
        <h1>Portfolio studio</h1>
        {account === undefined ? (
          !message && <p>Connecting…</p>
        ) : (
          <>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button className="solid">Sign in</button>
          </>
        )}
        {message && <p role="alert">{message}</p>}
        <a href="/">← Back to portfolio</a>
      </form>
    </main>
  );
}
function Dashboard({ account }) {
  const [page, select] = useState("Overview"),
    [snapshot, load] = useState(null),
    [data, set] = useState(null),
    [busy, wait] = useState(false),
    [preview, view] = useState(null),
    [notice, tell] = useState(null),
    [query, search] = useState(""),
    [filter, choose] = useState("all"),
    [token, show] = useState(""),
    [assets, library] = useState([]);
  const notify = (text, error = false) => tell({ text, error });
  useEffect(() => {
    let active = true;
    call("load")
      .then((x) => {
        if (active) {
          load(x);
          set(x.data);
        }
      })
      .catch((e) => {
        if (active) tell({ text: e.message, error: true });
      });
    return () => {
      active = false;
    };
  }, []);
  const [pending, review] = useState(null);
  const [access, setAccess] = useState();
  const [code, setCode] = useState("");
  const dirty = !!data && data !== snapshot?.data;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function go(p) {
    select(p);
    search("");
    choose("all");
    tell(null);
    show("");
    if (p === "Assistant") {
      setAccess(undefined);
      setCode("");
      call("assistantStatus")
        .then(setAccess)
        .catch((e) => notify(e.message, true));
      call("pending")
        .then(review)
        .catch((e) => notify(e.message, true));
    }
    if (p === "Media")
      call("media")
        .then(library)
        .catch((e) => notify(e.message, true));
  }
  async function changeAccess(action) {
    const prompts = {
      pair: "Pair this Windows signing key until revoked? This replaces the current assistant connection. Only accept a code from your own PC.",
      grant:
        "Issue a temporary key? This replaces existing access and clears any pending proposal.",
      revoke: "Disconnect Codex and clear the pending proposal?",
    };
    if (!confirm(prompts[action])) return;
    wait(true);
    try {
      const result = await call(
        action,
        action === "pair" ? code.trim() : undefined,
      );
      show(result.token || "");
      setCode("");
      setAccess(
        result.revoked
          ? null
          : result.device
            ? result
            : { expires: result.expires },
      );
      review(null);
      notify(action === "pair" ? "Windows account paired." : "Access updated.");
    } catch (e) {
      notify(e.message, true);
    } finally {
      wait(false);
    }
  }
  async function apply(action) {
    wait(true);
    try {
      const clean = validate(data);
      if (action === "preview") {
        view(published(clean));
        return;
      }
      if (
        action === "publish" &&
        !confirm(
          "Publish all changes now? Projects marked draft will be hidden.",
        )
      )
        return;
      const result = await call(action, clean, snapshot.revision);
      load(result);
      set(result.data);
      notify(
        action === "publish"
          ? "Published. Allow 30 seconds for caches."
          : "Draft saved.",
      );
    } catch (e) {
      const issue = e.issues?.[0];
      notify(
        issue ? issue.path.join(" › ") + " — " + issue.message : e.message,
        true,
      );
    } finally {
      wait(false);
    }
  }
  const exit = () => {
    if (!dirty || !data || confirm("Discard unsaved edits and sign out?"))
      logout();
  };
  if (!data)
    return (
      <main className="cms login">
        <div className="panel">
          <LabMark />
          <p>{notice?.text || "Opening workspace…"}</p>
          <button onClick={exit}>Sign out</button>
        </div>
      </main>
    );
  if (preview)
    return (
      <>
        <App portfolio={preview} />
        <button className="exit-preview" onClick={() => view(null)}>
          Exit preview ×
        </button>
      </>
    );
  const [, ...keys] = pages[page];
  const fields = Object.fromEntries(keys.map((k) => [k, data[k]]));
  if (page === "About") fields.summary = data.identity.summary;
  if (page === "Profile & hero") delete fields.identity;
  const profile = { ...data.identity };
  delete profile.summary;
  return (
    <main className="cms studio">
      <aside>
        <LabMark />
        <small>Content studio</small>
        {Object.entries(pages).map(([p]) => {
          const Icon = pages[p][0];
          return (
            <button
              key={p}
              className={page === p ? "selected" : ""}
              onClick={() => go(p)}
            >
              <Icon size={17} />
              {p}
            </button>
          );
        })}
        <button onClick={exit}>
          <LogOut size={16} />
          Sign out
        </button>
      </aside>
      <div className="workspace" key={page}>
        <header>
          <div>
            <small>
              {dirty ? "Unsaved edits" : "Revision " + snapshot.revision} ·{" "}
              {account.email}
            </small>
            <h1>{page}</h1>
          </div>
          <div className="actions">
            <button disabled={busy} onClick={() => apply("preview")}>
              <Eye size={16} />
              Preview
            </button>
            <button disabled={busy} onClick={() => apply("save")}>
              Save draft
            </button>
            <button
              className="solid"
              disabled={busy}
              onClick={() => apply("publish")}
            >
              {busy ? "Working…" : "Publish"}
            </button>
          </div>
        </header>
        {notice && (
          <button
            role="status"
            className={"notice " + (notice.error ? "bad" : "")}
            onClick={() => tell(null)}
          >
            {notice.text} ×
          </button>
        )}
        {page === "Overview" && (
          <>
            <div className="overview">
              <small>Portfolio overview</small>
              <h2>{data.identity.name}</h2>
              <p>
                {data.identity.title} · {data.identity.location}
              </p>
              <a href="/#home" target="_blank" rel="noreferrer">
                Open portfolio <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="counts">
              {["Projects", "Skills", "Experience", "Certifications"].map(
                (p) => (
                  <button key={p} onClick={() => go(p)}>
                    <strong>
                      {p === "Skills"
                        ? data.skills.flatMap((x) => x.items).length
                        : data[pages[p][1]].length}
                    </strong>
                    {p}
                  </button>
                ),
              )}
            </div>
            <div className="panel">
              <h2>
                <History size={20} /> Recent updates
              </h2>
              {snapshot.history.length ? (
                snapshot.history.map((row) => (
                  <p key={row.time}>
                    {row.action} · {new Date(row.time).toLocaleString()}
                  </p>
                ))
              ) : (
                <p>
                  Existing portfolio loaded. First publish imports it into
                  Firestore.
                </p>
              )}
            </div>
          </>
        )}
        {keys.length > 0 && (
          <fieldset disabled={busy} className="panel">
            {Array.isArray(data[keys[0]]) && (
              <div className="filters">
                <input
                  placeholder="Find entries…"
                  aria-label="Find entries"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {page === "Projects" && (
                  <select
                    value={filter}
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="all">All projects</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                  </select>
                )}
              </div>
            )}
            <div className="formgrid">
              <Fields
                value={page === "Profile & hero" ? profile : fields}
                query={query}
                filter={filter}
                notify={notify}
                change={(x) =>
                  set((old) => {
                    if (page === "Profile & hero")
                      return { ...old, identity: { ...old.identity, ...x } };
                    if (page === "About") {
                      const { summary, ...rest } = x;
                      return {
                        ...old,
                        ...rest,
                        identity: { ...old.identity, summary },
                      };
                    }
                    return { ...old, ...x };
                  })
                }
              />
            </div>
          </fieldset>
        )}
        {page === "Assistant" && (
          <div className="panel">
            <h2>Codex access</h2>
            {access === undefined ? (
              <p>Checking access…</p>
            ) : (
              <>
                {access?.device ? (
                  <>
                    <p>
                      <strong>Windows account paired</strong> ·{" "}
                      {new Date(access.created).toLocaleDateString()}
                    </p>
                    <small>
                      Public key {access.device.slice(0, 12)}…
                      {access.device.slice(-12)}
                    </small>
                    <p>
                      This PC can work on drafts until you revoke access or
                      reset your password. Revoke before switching computers.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Run <code>npm run mcp:pair</code> in your portfolio folder
                      on your own Windows PC. Enter its public pairing code
                      once. Never pair a code sent by someone else.
                    </p>
                    <label>
                      Public pairing code
                      <input
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </label>
                    <p>
                      <button
                        className="solid"
                        disabled={busy || !/^[\w-]{86}$/.test(code.trim())}
                        onClick={() => changeAccess("pair")}
                      >
                        Pair Windows account
                      </button>
                    </p>
                    <details>
                      <summary>Temporary access for another MCP client</summary>
                      <p>
                        Temporary keys expire after one hour. Keep them out of
                        chat.
                      </p>
                      <button
                        disabled={busy}
                        onClick={() => changeAccess("grant")}
                      >
                        Generate key
                      </button>
                    </details>
                    {access?.expires && (
                      <p>
                        Temporary key expires at{" "}
                        {new Date(access.expires).toLocaleTimeString()}.
                      </p>
                    )}
                  </>
                )}
                {access && (
                  <button
                    disabled={busy}
                    onClick={() => changeAccess("revoke")}
                  >
                    Revoke
                  </button>
                )}
              </>
            )}
            {token && (
              <div>
                <label>
                  One-hour MCP key
                  <input
                    type="password"
                    autoComplete="off"
                    readOnly
                    value={token}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(token);
                      notify("Key copied. Paste it into the terminal prompt.");
                    } catch {
                      notify(
                        "Select the key above and copy it manually.",
                        true,
                      );
                    }
                  }}
                >
                  Copy key
                </button>
              </div>
            )}
            <p>
              Ask Codex to list your portfolio projects. New projects start as
              private drafts. Reload after creation to see them. For edits,
              review one proposal at a time within 15 minutes. Only you can
              approve and publish.
            </p>
            <p>
              <button
                onClick={() =>
                  call("pending")
                    .then(review)
                    .catch((e) => notify(e.message, true))
                }
              >
                Refresh pending changes
              </button>
            </p>
            {pending && (
              <div>
                <h2>{pending.tool}</h2>
                <pre
                  style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                >
                  {JSON.stringify(pending.changes, null, 2)}
                </pre>
                {["approve", "reject"].map((action) => (
                  <button
                    key={action}
                    disabled={dirty || busy}
                    onClick={async () => {
                      if (
                        !confirm(
                          action === "approve"
                            ? "Apply this change to your draft?"
                            : "Reject this request?",
                        )
                      )
                        return;
                      try {
                        const result = await call(action, pending.request);
                        if (result) {
                          load(result);
                          set(result.data);
                        }
                        review(null);
                        notify("Request resolved.");
                      } catch (e) {
                        notify(e.message, true);
                      }
                    }}
                  >
                    {action === "approve" ? "Apply to draft" : "Reject"}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {page === "Media" && (
          <section className="panel">
            <h2>Uploaded files</h2>
            <p>
              Upload from the profile, project, certificate or document editor.
              Detach and publish before permanently removing a file.
            </p>
            {!assets.length && <small>No files loaded.</small>}
            {assets.map((a) => (
              <div className="asset" key={a.id}>
                {a.format !== "pdf" && <img alt="" src={a.url} />}
                <a href={a.url} target="_blank" rel="noreferrer">
                  {a.kind} · {a.format} · {Math.ceil(a.bytes / 1024)} KB
                </a>
                <button
                  onClick={async () => {
                    if (
                      !confirm("Permanently delete this file from Cloudinary?")
                    )
                      return;
                    try {
                      await call("remove", { id: a.id });
                      go("Media");
                    } catch (e) {
                      notify(e.message, true);
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
