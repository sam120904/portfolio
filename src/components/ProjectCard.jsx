import MediaImage from "./MediaImage";
import { ArrowUpRight, Check, ChevronDown, Medal } from "lucide-react";

// Illustrative line drawings. The captions, stack and project notes come from portfolio.js.
function Cargo() {
  return (
    <>
      <path className="facet" d="M78 58 164 28 224 51 137 84Z M137 84V136L224 101V51Z" />
      <path d="M78 58V109L137 136" />
      {Array.from({ length: 8 }, (_, i) =>
        <path key={i} transform={`translate(${i * 10} ${-i * 4})`} d="M145 86V127L149 125V84Z" />)}
      <path d="M83 66V105L131 127V87Z M107 77V116M93 75V106M121 87V119M88 87L98 92M116 100L126 105" />
      <path className="trace" d="M92 59 164 34 208 51 137 78Z M112 65 179 41M124 70 191 46" />
      <g className="signal">
        <circle cx="182" cy="93" r="6" />
        <path d="M182 87V69M175 74Q182 65 189 74M171 69Q182 56 193 69" />
      </g>
      <path className="leader" d="M188 93H238L250 81H282 M106 75 64 50H18" />
      <circle className="pin" cx="106" cy="75" r="2.5" />
      <text x="19" y="45">GPS</text>
      <text x="279" y="75" textAnchor="end">RFID</text>
    </>
  );
}

function Hydroponics() {
  return (
    <>
      <path className="facet" d="M68 84 165 54 228 76 131 109Z M131 109V132L228 98V76Z" />
      <path d="M68 84V107L131 132 M77 100 124 118" />
      <path className="trace" d="M137 117 222 87M137 123 222 93" />
      {[102, 136, 170].map((x, i) => (
        <g key={x} transform={`translate(${x} ${83 - i * 10})`}>
          <ellipse rx="12" ry="4" />
          <path d="M-9 2L-6 8Q0 11 6 8L9 2 M0 0V-17" />
          <path className="signal facet" d="M0 -11Q-15 -10 -16 -26Q-1 -26 0 -11ZM0 -17Q1 -34 15 -33Q17 -18 0 -17Z" />
        </g>
      ))}
      <path d="M203 82V48H215V82M207 53H211M207 58H211" />
      <path className="leader" d="M215 50H233L247 36H286 M90 62 77 53H17" />
      <circle className="pin" cx="90" cy="62" r="2.5" />
      <text x="18" y="48">CNN</text>
      <text x="285" y="31" textAnchor="end">ESP32</text>
    </>
  );
}

function Detection() {
  return (
    <>
      <path className="facet" d="M71 41H226V54H71Z" />
      <path d="M71 54V124H226V54 M79 47H82M88 47H91 M97 47H100" />
      <path className="trace" d="M79 113H218M79 118H218M148 60V119" />
      <path d="M104 105V90L117 83 127 73H164L180 85 195 89V105H184M165 105H133M117 105H104 M126 86H170L161 78H133Z M148 78V86" />
      <circle cx="125" cy="104" r="7" /><circle cx="175" cy="104" r="7" />
      <path className="signal" d="M96 77V65H110 M188 65H202V77M202 103V116H188M110 116H96V103" />
      <path className="leader" d="M202 65 241 26H281" />
      <text x="281" y="21" textAnchor="end">YOLOv8</text>
    </>
  );
}

function Food() {
  return (
    <>
      <path className="facet" d="M150 99 199 77V115L150 137Z" />
      <path d="M101 77 150 55 199 77 M150 137 101 115V77L150 99 M112 97 135 107 M112 104 127 111" />
      <path d="M101 77 83 65 132 43 150 55 168 43 217 65 199 77 M101 77 87 90 136 112 150 99 164 112 213 90 199 77" />
      <path className="signal" d="M141 77Q134 67 130 68Q121 60 127 53Q136 46 141 55Q147 46 154 53Q163 62 141 77Z M64 113H84M71 106 64 113 71 120M218 113H238M231 106 238 113 231 120" />
      <path className="leader" d="M217 65 239 43H284" />
      <text x="281" y="38" textAnchor="end">NGO</text>
    </>
  );
}

function Wellness() {
  return (
    <>
      <rect x="115" y="24" width="68" height="114" rx="9" />
      <rect className="facet" x="121" y="37" width="56" height="84" rx="3" />
      <path className="trace" d="M129 55H144M129 60H137M157 111H169" />
      <path d="M143 30H155 M144 130H154M129 48H151 M129 105H166M129 111H151" />
      <path className="signal" d="M67 83H128L134 76 140 91 149 56 157 98 164 83H210" />
      <circle className="signal" cx="214" cy="83" r="4" />
      <path className="leader" d="M218 83 244 57H290" />
      <text x="289" y="51" textAnchor="end">BIOSENSOR</text>
    </>
  );
}

const drawings = { __proto__: null, cargo: Cargo, hygrow: Hydroponics, yolo: Detection, food: Food, neuro: Wellness };

export function ProjectThumbnail({id}) {
 const Drawing=drawings[id]
 return <div className="blueprint mini-print">{Drawing?<svg viewBox="0 0 300 156" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><Drawing/></svg>:<span>+</span>}</div>
}

function ProjectLink({ link, name }) {
  return (
    <a className={link.primary ? "button button--primary" : undefined}
      href={link.href} target="_blank" rel="noreferrer">
      {link.label}<span className="sr-only"> for {name}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

export default function ProjectCard({ project, index }) {
  const Drawing = drawings[project.id];
  const activeLinks = project.links.filter(link => !link.href.startsWith("TODO:"));
  return (
    <article className="project-wrap pop" data-project={project.id} id={`work-${project.id}`} data-featured={project.featured}
      style={{ "--delay": index + 1 }} aria-labelledby={`project-${index}`}>
      <div className="project-card card">
        <div className="blueprint">
          <span className="sheet-id">Fig. {String(index + 1).padStart(2, "0")}</span>
          {project.thumbnail ? <MediaImage src={project.thumbnail} alt={project.name}/> : Drawing ? (
            <svg viewBox="0 0 300 156" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round">
              <path className="datum" d="M150 8V147M38 82H264M65 143H236M65 139V147M236 139V147" />
              <path className="trace" d="M106 141V145M128 141V145M150 140V146M172 141V145M194 141V145" />
              <Drawing />
            </svg>
          ) : <span className="project-placeholder">{project.name}</span>}
          {project.year && <span className="sheet-year">{project.year}</span>}
        </div>
        <div className="project-body">
          <div className="project-title">
            <h3 className="project-heading" id={`project-${index}`}>{project.shortName ?? project.name}</h3>
            {project.result && (
              <span className="project-badge"><Medal size={16} aria-hidden="true" />{project.result}</span>
            )}
          </div>
          <p className="muted project-subtitle">{project.subtitle}</p>
          {project.highlights && (
            <div className="project-highlights">
              {project.highlights.map(item => <span key={item.label}><strong>{item.value}</strong> {item.label}</span>)}
            </div>
          )}
          <div className="tag-row">{[...project.stack,...project.tags].map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
          {project.screenshots.map(url=><a className="shot" key={url} href={url} target="_blank" rel="noreferrer"><MediaImage src={url} alt={project.name+" screenshot"} /></a>)}
          {project.description && <p>{project.description}</p>}
        </div>
        <div className="project-actions">
          <div className="project-links">
            {project.badge && (
              <span className="project-status"><Check size={15} aria-hidden="true" />{project.badge}</span>
            )}
            {activeLinks.map(link => <ProjectLink key={link.label} link={link} name={project.name} />)}
          </div>
          {project.bullets && (
            <details className="project-notes">
              <summary>Project notes <span className="sr-only">for {project.name}</span><ChevronDown size={18} /></summary>
              <ul>{project.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
              {project.related && <ProjectLink link={project.related} name={project.name} />}
            </details>
          )}
        </div>
      </div>
    </article>
  );
}
