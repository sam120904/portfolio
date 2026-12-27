import { ProjectThumbnail } from "./ProjectCard";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search as Icon, X, ArrowUpRight } from "lucide-react";
import { documents, rank } from "../../shared/search";
import MediaImage from "./MediaImage";
import "./search.css";
const examples = [
  "Which projects use Python?",
  "Computer vision projects",
  "Database experience",
  "IoT projects",
  "Hackathons",
];
export default function Search({ data }) {
  const dialog = useRef(null),
    request = useRef(null);
  const [query, set] = useState(""),
    [answer, show] = useState(null);
  async function find(q) {
    if (q.trim().length < 2) return;
    request.current?.abort();
    const c = new AbortController();
    request.current = c;
    set(q);
    show("loading");
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "search", data: q }),
        signal: AbortSignal.any([c.signal, AbortSignal.timeout(7000)]),
      });
      if (!res.ok) throw Error();
      const result = await res.json();
      if (!c.signal.aborted) show(result);
    } catch {
      if (!c.signal.aborted)
        show({ mode: "Local", results: rank(documents(data), q) });
    }
  }
  function visit(e, r) {
    e.preventDefault();
    dialog.current.close();
    location.hash = r.section;
    const target = document.getElementById(r.anchor || r.section);
    if (target) {
      target.scrollIntoView({ block: r.anchor ? "center" : "start" });
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
  const results = answer?.results;
  return (
    <>
      <button
        aria-label="Search portfolio"
        className="control-button finder"
        onClick={() => dialog.current.showModal()}
      >
        <Icon size={18} />
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="find-dialog"
          aria-label="Search portfolio"
          onClose={() => {
            request.current?.abort();
            show(null);
          }}
        >
          <header>
            <span>Engineering Lab / Search</span>
            <button
              onClick={() => dialog.current.close()}
              aria-label="Close search"
            >
              <X />
            </button>
          </header>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              find(query);
            }}
          >
            <input
              type="search"
              placeholder="Ask about my work…"
              aria-label="Search query"
              required
              minLength={2}
              maxLength={180}
              value={query}
              onChange={(e) => {
                request.current?.abort();
                set(e.target.value);
                show(null);
              }}
            />
            <button className="button button--primary" aria-label="Run search">
              <Icon size={20} />
            </button>
          </form>
          <div className="tag-row">
            {examples.map((q) => (
              <button className="tag" key={q} onClick={() => find(q)}>
                {q}
              </button>
            ))}
          </div>
          <div role="status">
            {answer === "loading" ? (
              "Searching published work…"
            ) : results?.length ? (
              <>
                <small>
                  {answer.mode} · {results.length} matches
                </small>
                <p>
                  {results.every((r) => r.section === "projects")
                    ? "Matching projects — " +
                      results.map((r) => r.title).join(", ")
                    : results[0].title + " — " + results[0].detail}
                </p>
              </>
            ) : results ? (
              "I couldn’t find that in the published portfolio. Try a skill, project or employer."
            ) : (
              ""
            )}
          </div>
          {results?.map((r, i) => (
            <a
              key={i}
              className="match"
              href={"#" + r.section}
              onClick={(e) => visit(e, r)}
            >
              {r.image ? (
                <MediaImage src={r.image} alt="" />
              ) : r.anchor ? (
                <ProjectThumbnail id={r.anchor.slice(5)} />
              ) : null}
              <div>
                <small>{r.section}</small>
                <h3>{r.title}</h3>
                <p>{r.detail}</p>
                <div className="tag-row">
                  {r.tags.map((t) => (
                    <span
                      key={t}
                      className={
                        "tag " + (r.highlight.includes(t) ? "hit" : "")
                      }
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </dialog>,
        document.body,
      )}
    </>
  );
}
