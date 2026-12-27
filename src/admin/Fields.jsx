import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  GripVertical,
  Upload,
  Plus,
} from "lucide-react";
import { call } from "./auth";
const blanks = {
  projects: {
    name: "",
    shortName: "",
    subtitle: "",
    year: "",
    status: "draft",
    featured: false,
    thumbnail: "",
    screenshots: [],
    stack: [],
    tags: [],
    description: "",
    bullets: [],
    result: "",
    badge: "",
    links: [],
    highlights: [],
  },
  highlights: { value: "", label: "" },
  links: { label: "", href: "", primary: false },
  education: {
    college: "",
    degree: "",
    location: "",
    period: "",
    classYear: "",
    description: "",
  },
  skills: { category: "", description: "", items: [] },
  experience: { role: "", company: "", period: "", bullets: [] },
  awards: { title: "", issuer: "", date: "", href: "", label: "" },
  hackathons: { name: "", result: "", details: "", tags: [], href: "" },
  contact: { label: "", value: "", href: "" },
  documents: { label: "", value: "", href: "" },
  learningLog: { title: "", detail: "", progress: 0, comingSoon: false },
  stats: { value: 0, label: "", suffix: "", source: "" },
  legacyStats: { value: "", label: "" },
  legacySkillGroups: { category: "", description: "", items: [] },
};
const labels = {
  primary: "Projects button",
  secondary: "Résumé button",
  tertiary: "Contact button",
  intro: "Short introduction",
  photo: "Profile photo",
  href: "URL",
  status: "Visibility on publish",
  bullets: "Key points",
  focus: "Focus areas",
  stack: "Technologies",
  items: "Skills",
  summary: "About paragraphs",
  related: "Related link",
};
const label = (k) =>
  labels[k] ||
  k.replace(/([A-Z])/g, " $1").replace(/^./, (x) => x.toUpperCase());
const name = (item) =>
  item.name ||
  item.company ||
  item.college ||
  item.title ||
  item.category ||
  item.label ||
  "New entry";
function Asset({ kind, value, change, notify }) {
  const [busy, set] = useState(false);
  async function upload(file) {
    if (!file) return;
    set(true);
    try {
      if (file.size > 2900000)
        throw Error("Choose a file smaller than 2.9 MB.");
      const reader = new FileReader();
      const content = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const result = await call("upload", { kind, content });
      change(result.url);
      notify("Upload complete. Save changes to attach the file.");
    } catch (e) {
      notify(e.message, true);
    } finally {
      set(false);
    }
  }
  return (
    <div className="asset">
      {value &&
        (/\.pdf($|\?)/i.test(value) || kind === "resume" ? (
          <a href={value} target="_blank" rel="noreferrer">
            View PDF ↗
          </a>
        ) : (
          <img src={value} alt="Upload preview" />
        ))}
      <label className="tool">
        <Upload size={15} />
        {busy ? "Uploading…" : value ? "Replace file" : "Upload file"}
        <input
          hidden
          disabled={busy}
          type="file"
          accept={
            kind === "resume"
              ? "application/pdf"
              : "image/png,image/jpeg,image/webp" +
                (kind === "document" ? ",application/pdf" : "")
          }
          onChange={(e) => upload(e.target.files[0])}
        />
      </label>
      <small>Public media · 2.9 MB max</small>
    </div>
  );
}
export default function Fields({
  value,
  change,
  notify,
  group = "",
  query = "",
  filter = "all",
}) {
  function update(key, v) {
    change({ ...value, [key]: v });
  }
  return Object.entries(value).map(([key, v]) => {
    if (key === "id") return null;
    const title =
      group === "links" && key === "primary" ? "Primary button" : label(key);
    if (Array.isArray(v)) {
      const template = blanks[key];
      const move = (i, j) => {
        const a = v.slice();
        a.splice(j, 0, ...a.splice(i, 1));
        update(key, a);
      };
      const add = () =>
        update(key, [
          ...v,
          template
            ? {
                ...structuredClone(template),
                ...(key === "projects" ? { id: crypto.randomUUID() } : {}),
              }
            : "",
        ]);
      const visible = v
        .map((item, i) => ({ item, i }))
        .filter(
          ({ item }) =>
            group ||
            ((!query ||
              JSON.stringify(item)
                .toLowerCase()
                .includes(query.toLowerCase())) &&
              (filter === "all" || item.status === filter)),
        );
      return (
        <section key={key} className="collection">
          <header>
            <b>
              {title} · {v.length}
            </b>
            <button className="tool" onClick={add}>
              <Plus size={15} />
              Add {key === "projects" ? "project" : "entry"}
            </button>
          </header>
          {!visible.length && (
            <small>
              {v.length ? "No matching entries." : "No entries yet."}
            </small>
          )}
          {visible.map(({ item, i }) => {
            const set = (x) =>
              update(
                key,
                v.map((old, n) => (n === i ? x : old)),
              );
            const controls = (
              <div className="rowtools">
                <GripVertical size={16} />
                <button
                  title="Move up"
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  title="Move down"
                  disabled={i === v.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  title="Remove entry"
                  onClick={() =>
                    confirm(
                      "Remove " +
                        (template ? name(item) : "this entry") +
                        " from the working copy?",
                    ) &&
                    update(
                      key,
                      v.filter((_, n) => n !== i),
                    )
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
            return (
              <div
                className="entry"
                key={item.id || i}
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  e.dataTransfer.setData("text/plain", key + "-" + i);
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const id = e.dataTransfer.getData("text/plain");
                  const n = Number(id.slice(key.length + 1));
                  if (id === key + "-" + n && v[n] != null) move(n, i);
                }}
              >
                {template ? (
                  <details>
                    <summary>
                      {name(item)} {item.status && <small>{item.status}</small>}
                    </summary>
                    <div className="formgrid">
                      <Fields
                        group={key}
                        value={{ ...template, ...item }}
                        change={set}
                        notify={notify}
                      />
                      {key === "projects" && !item.related && (
                        <button
                          onClick={() =>
                            set({ ...item, related: { label: "", href: "" } })
                          }
                        >
                          Add related link
                        </button>
                      )}
                    </div>
                  </details>
                ) : (
                  <div className="simple">
                    <textarea
                      aria-label={title}
                      rows={["summary", "bullets"].includes(key) ? 3 : 1}
                      value={item}
                      onChange={(e) => set(e.target.value)}
                    />
                    {key === "screenshots" && (
                      <Asset
                        kind="image"
                        value={item}
                        change={set}
                        notify={notify}
                      />
                    )}
                  </div>
                )}
                {controls}
              </div>
            );
          })}
        </section>
      );
    }
    if (typeof v === "object")
      return (
        <section className="collection" key={key}>
          <b>{title}</b>
          <Fields
            value={v}
            change={(x) => update(key, x)}
            group={key}
            notify={notify}
          />
          {key === "related" && (
            <button
              onClick={() => {
                if (confirm("Remove related link?")) {
                  const copy = { ...value };
                  delete copy.related;
                  change(copy);
                }
              }}
            >
              Remove link
            </button>
          )}
        </section>
      );
    const asset =
      key === "resume"
        ? "resume"
        : ["photo", "thumbnail"].includes(key)
          ? "image"
          : key === "href" && ["awards", "documents"].includes(group)
            ? "document"
            : null;
    const props = {
      value: v,
      onChange: (e) =>
        update(
          key,
          typeof v === "number" ? Number(e.target.value) : e.target.value,
        ),
    };
    const long = [
      "description",
      "intro",
      "detail",
      "details",
      "contactIntro",
    ].includes(key);
    return (
      <div className={asset || long ? "wide" : ""} key={key}>
        <label>
          {title}
          {typeof v === "boolean" ? (
            <input
              type="checkbox"
              checked={v}
              onChange={(e) => update(key, e.target.checked)}
            />
          ) : key === "status" ? (
            <select {...props}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          ) : long ? (
            <textarea rows={3} {...props} />
          ) : (
            <input
              type={typeof v === "number" ? "number" : "text"}
              {...props}
            />
          )}
        </label>
        {asset && (
          <Asset
            kind={asset}
            value={v}
            change={(x) => update(key, x)}
            notify={notify}
          />
        )}
      </div>
    );
  });
}
