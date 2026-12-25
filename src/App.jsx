import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowUpRight, Braces, BrainCircuit, CalendarDays, Cloud, Code2, Database, Download,
  Github, GraduationCap, Linkedin, Mail, MapPin, Medal, PanelsTopLeft, Phone, Server, ShieldCheck, Trophy,
} from "lucide-react";
import ProjectCard from "./components/ProjectCard";
import { portfolio } from "./data/portfolio";
import Petals from "./components/Petals";
import TopBarToggles from "./components/TopBarToggles";
import FlightGuide from "./components/flight/FlightGuide";
import SuitScene from "./components/flight/SuitScene";
import HeroAssembly from "./components/HeroAssembly";
import LabMark from "./components/LabMark";
import IntroOverlay, { ProfileLinks } from "./components/IntroOverlay";
import { readStoredBoolean, readStoredTheme } from "./components/preferences";

const pages = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "wins", label: "Wins and badges" },
  { id: "education", label: "Education" },
  { id: "learning", label: "Learning log" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];


const roles = <>AI Engineer Trainee <span aria-hidden="true">/</span> Full-stack developer</>;

function Avatar() {
  return (
    <div className="avatar-wrap pop">
      <button className="avatar-button" aria-label="Samarth Sharma profile photo">
        <img className="profile-photo" src="/WhatsApp Image 2026-12-19 at 21.58.32.jpeg" alt="Samarth Sharma" />
      </button>
      <span className="location"><MapPin size={16} /> {portfolio.identity.location}</span>
    </div>
  );
}

function Page({ id, title, index, children }) {
  const isVisible = usePageReveal(id);
  const [selectedSkill, setSelectedSkill] = useState(null);
  function selectSkill(name) {
    setSelectedSkill(previous => ({ name, turn: (previous?.turn ?? 0) + 1 }));
  }
  return (
    <section id={id} className={`page ${isVisible ? "is-visible" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="page-content">
        <div className="section-heading pop">
          <div>
            <span className="section-number" aria-hidden="true">{String(index + 1).padStart(2, "0")} / {pages.length}</span>
            <h2 className="title-chip" id={`${id}-title`}>{title}</h2>
          </div>
          {id !== "projects" && <SuitScene key={selectedSkill?.turn} section={id} skill={selectedSkill?.name} />}
        </div>
        <div className="page-body">{children(selectSkill)}</div>
      </div>
    </section>
  );
}

function usePageReveal(id) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const page = document.getElementById(id);
    const root = document.querySelector(".site-scroll");
    if (!page || !root) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { root, threshold: 0.1 });
    observer.observe(page);
    return () => observer.disconnect();
  }, [id]);
  return visible;
}

function ImpactStats() {
  const panel = useRef(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const element = panel.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function finish() {
      cancelAnimationFrame(frame);
      setProgress(1);
    }
    // The panel can remain visible after the navigation moves to Experience.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || motion.matches) {
        finish();
        return;
      }
      const started = performance.now();
      function tick(now) {
        const fraction = Math.min(1, Math.max(0, now - started) / 1100);
        setProgress(fraction);
        if (fraction < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }, { root: element.closest(".site-scroll") });
    observer.observe(element);
    motion.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", finish);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={panel} className="card stats-card pop" role="group" aria-label="Project impact and results" style={{ "--delay": 2 }}>
      {portfolio.stats.map(metric => (
        <div className="stat" key={metric.label}>
          <span className="stat-source">{metric.source}</span>
          <b className="stat-value" aria-hidden="true">{Math.round(metric.value * progress)}{metric.suffix}</b>
          <span><span className="sr-only">{metric.value}{metric.suffix} </span>{metric.label}</span>
        </div>
      ))}
    </div>
  );
}

const moduleIcons = {
  Languages: Braces, Frontend: PanelsTopLeft, Backend: Server,
  Database, "AI and Machine Learning": BrainCircuit, Cloud,
};
const email = portfolio.contact.find(item => item.label === "Email");
const contactIcons = { Phone, LinkedIn: Linkedin, GitHub: Github, LeetCode: Code2 };

function EvidenceLink({ item, children }) {
  if (!item.href || item.href.startsWith("TODO:")) return null;
  return (
    <a className="evidence-link" href={item.href} target="_blank" rel="noreferrer">
      {children}<span className="sr-only"> for {item.name ?? item.title}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

function ContactLink({ item }) {
  const Icon = contactIcons[item.label] ?? ArrowUpRight;
  const external = item.href.startsWith("https:");
  return (
    <a className="contact-link" href={item.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
      <Icon size={21} aria-hidden="true" />
      <strong>{item.label}</strong>
      <span>{item.value}</span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [theme, setTheme] = useState(readStoredTheme);
  const [windEnabled, setWindEnabled] = useState(() => readStoredBoolean("portfolio-wind", true));
  const [petalsEnabled, setPetalsEnabled] = useState(() => readStoredBoolean("portfolio-petals", true));
  const pageRoot = useRef(null);
  const [replay, setReplay] = useState(0);
  const petalsControllerRef = useRef(null);
  const heroVisible = usePageReveal("home");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("portfolio-petals", String(petalsEnabled));
      window.localStorage.setItem("portfolio-wind", String(windEnabled));
    } catch {
      // Keep the current tab's control state if storage is unavailable.
    }
  }, [petalsEnabled, windEnabled]);

  const handleThemeChange = useCallback((nextTheme) => setTheme(nextTheme), []);

  function handleShellClick(event) {
    if (!petalsEnabled || event.target.closest(".topbar, .dot-nav, .assembly, .spiral-link, .replay-flight, .project-card, .contact-link")) return;
    petalsControllerRef.current?.burst(event.clientX, event.clientY, 22);
  }

  useEffect(() => {
    const root = pageRoot.current;
    if (!root) return undefined;
    const targets = [...root.querySelectorAll(".page")];
    const initialPage = targets.find(target => `#${target.id}` === window.location.hash);
    initialPage?.scrollIntoView({ behavior: "instant" });
    function updateCurrentPage() {
      const middle = root.getBoundingClientRect().top + root.clientHeight / 2;
      const current = targets.find((target) => {
        const bounds = target.getBoundingClientRect();
        return bounds.top <= middle && bounds.bottom > middle;
      });
      if (current) setActivePage(current.id);
    }
    // Observe a narrow band at the centre. Visibility ratios can miss a
    // crossing entirely when both neighbouring sections exceed the viewport.
    let observer;
    const resize = new ResizeObserver(() => {
      observer?.disconnect();
      const inset = Math.max(0, Math.floor(root.clientHeight / 2) - 1);
      observer = new IntersectionObserver(updateCurrentPage, {
        root, rootMargin: `-${inset}px 0px`,
      });
      targets.forEach(target => observer.observe(target));
    });
    resize.observe(root);
    return () => {
      resize.disconnect();
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="portfolio-shell" onClick={handleShellClick}>
      <IntroOverlay replay={replay} />
      <header className="topbar" aria-label="Site controls">
        <a className="logo-chip" href="#home" aria-label="Samarth Sharma home"><LabMark /></a>
        <nav className="quick-nav" aria-label="Main sections">
          {pages.filter(({ id }) => ["home", "about", "experience", "skills", "projects", "contact"].includes(id)).map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={id === activePage ? "location" : undefined}>{label}</a>
          ))}
        </nav>
        <TopBarToggles theme={theme} onToggleTheme={handleThemeChange} petalsEnabled={petalsEnabled} onTogglePetals={() => setPetalsEnabled((enabled) => !enabled)} windEnabled={windEnabled} onToggleWind={() => setWindEnabled((enabled) => !enabled)} />
      </header>

      <nav className="dot-nav" aria-label="Page navigation">
        {pages.map((page) => <a key={page.id} className={activePage === page.id ? "active" : ""} aria-current={activePage === page.id ? "location" : undefined} href={`#${page.id}`} aria-label={page.label} title={page.label} />)}
      </nav>

      <main id="sc" ref={pageRoot} className="site-scroll">
        <section id="home" className={`page page--hero ${heroVisible ? "is-visible" : ""}`} aria-labelledby="home-title">
          <div className="page-content hero-content">
            <div className="hero-copy">
              <div className="hero-identity">
                <Avatar />
                <div className="kicker pop" style={{ "--delay": 0 }}>{portfolio.identity.availability}</div>
              </div>
              <h1 className="hero-title pop" id="home-title" style={{ "--delay": 1 }}>{portfolio.identity.name}<span>.</span></h1>
              <p className="roles">{roles}</p>
              <p className="hero-summary pop" style={{ "--delay": 2 }}>AI Engineer Trainee and Computer Science student building practical machine learning and full-stack products.</p>
              <p className="hero-tagline muted pop" style={{ "--delay": 3 }}>{portfolio.identity.legacyTagline}</p>
              <div className="hero-actions pop" style={{ "--delay": 3 }}>
                <a className="button button--primary" href="#projects">View my work <ArrowUpRight size={18} /></a>
                <a className="button button--light" href={portfolio.identity.resume} download><Download size={18} /> Download resume</a>
              </div>
              <div className="hero-links">
                <ProfileLinks />
                <div className="hero-guide">
                  <FlightGuide section="home" />
                  <button type="button" className="replay-flight" onClick={() => setReplay(count => count + 1)}>
                    <span>Replay intro</span>
                  </button>
                </div>
              </div>
            </div>
            <HeroAssembly theme={theme} active={heroVisible} />
          </div>
          <a href="#about" className="spiral-link" aria-label="Start the tour" title="Start the tour">
            <svg className="spiral" viewBox="-40 -40 80 80" aria-hidden="true">
              <path d="M-15 0C-15 -24 20 -24 20 0C20 31 -26 31 -26 0C-26 -40 32 -40 32 0C32 25 13 36 -4 36" />
              <circle r="38" strokeDasharray="1 5" />
            </svg>
            <ArrowDown size={20} aria-hidden="true" />
          </a>
        </section>

        <Page id="about" title="About me" index={1}>
          {() => <>
            <div className="grid grid--about">
              <article className="card about-bio pop" style={{ "--delay": 1 }}>
                {portfolio.identity.summary.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                <p className="about-degree">
                  <GraduationCap size={21} aria-hidden="true" />
                  <span>{portfolio.identity.degree} · Class of 2027</span>
                </p>
              </article>
              <ImpactStats />
            </div>
            <div className="about-footer pop" style={{ "--delay": 3 }}>
              <p>{portfolio.identity.tagline}</p>
              <ul aria-label="Earlier portfolio statistics">
                {portfolio.legacyStats.map(stat => <li key={stat.label}><strong>{stat.value}</strong> {stat.label}</li>)}
              </ul>
            </div>
          </>}
        </Page>

        <Page id="experience" title="Work experience" index={2}>
          {() => (
            <div className="timeline guide-track">
              <FlightGuide section="experience" />
              {portfolio.experience.map((role, i) => (
                <article className="card position-card pop" key={role.company} style={{ "--delay": i + 1 }}>
                  <div className="position-heading">
                    <h3>{role.company}</h3>
                    <p>{role.role}</p>
                    <span>{role.period}</span>
                  </div>
                  <ul>{role.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
                </article>
              ))}
            </div>
          )}
        </Page>

        <Page id="skills" title="Tech skills" index={3}>
          {selectSkill => <>
            <p className="section-hint muted">{portfolio.copy.skillsIntro}</p>
            <div className="guide-track module-grid">
              <FlightGuide section="skills" />
              {portfolio.skills.map((group, i) => {
                const Icon = moduleIcons[group.category] ?? Code2;
                return (
                  <article className="card skill-group pop" data-size={group.items.length} style={{ "--delay": i + 1 }} key={group.category}>
                    <div className="module-heading">
                      <Icon size={22} aria-hidden="true" />
                      <h3>{group.category}</h3>
                      <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="bubble-list">
                      {group.items.map(skill => (
                        <button type="button" className="skill-bubble" key={skill} onClick={event => {
                          event.stopPropagation();
                          selectSkill(skill);
                          if (!petalsEnabled) return;
                          const box = event.currentTarget.getBoundingClientRect();
                          petalsControllerRef.current?.burst(box.left + box.width / 2, box.top + box.height / 2, 18);
                        }}>{skill}</button>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="learning-paths pop" style={{ "--delay": 6 }}>
              <h3>Learning paths</h3>
              <div className="path-grid">
                {portfolio.legacySkillGroups.map(group => (
                  <article key={group.category}>
                    <h4>{group.category}</h4>
                    <p className="muted">{group.description}</p>
                    <div className="tag-row">
                      {group.items.map(skill => <span className="tag" key={skill}>{skill}</span>)}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </>}
        </Page>

        <Page id="projects" title="Projects" index={4}>
          {() => <>
            <p className="section-hint muted pop" style={{ "--delay": 1 }}>{portfolio.copy.projectsIntro}</p>
            <div className="grid grid--projects">
              <FlightGuide section="projects" />
              {portfolio.projects.map((project, i) => <ProjectCard project={project} index={i} key={project.name} />)}
            </div>
          </>}
        </Page>

        <Page id="wins" title="Wins and badges" index={5}>
          {() => <>
            <p className="section-hint muted pop" style={{ "--delay": 1 }}>{portfolio.copy.achievementsIntro}</p>
            <div className="grid grid--wins">
              {portfolio.hackathons.map((win, i) => {
                const Icon = win.result === "Winner" ? Trophy : Medal;
                return (
                  <article className="card win-card pop" key={win.name} style={{ "--delay": i + 1 }}>
                    <p className="win-result"><Icon size={24} aria-hidden="true" />{win.result}</p>
                    <h3>{win.name}</h3>
                    <p className="muted">{win.details}</p>
                    <div className="tag-row">{win.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
                    <EvidenceLink item={win}>View result</EvidenceLink>
                  </article>
                );
              })}
            </div>
            <div className="badge-list pop" style={{ "--delay": 3 }}>
              {portfolio.awards.slice(0, 3).map(award => {
                const Icon = award.issuer === "Amazon Web Services" ? Cloud : ShieldCheck;
                return (
                  <article key={award.title}>
                    <Icon size={21} aria-hidden="true" />
                    <h3>{award.title}<small>{award.issuer}</small></h3>
                    <span>{award.date}</span>
                    <EvidenceLink item={award}>{award.label}</EvidenceLink>
                  </article>
                );
              })}
            </div>
          </>}
        </Page>

        <Page id="education" title="Education" index={6}>
          {() => <article className="card education-card pop" style={{ "--delay": 1 }}>
            <div className="degree-mark"><GraduationCap size={68} strokeWidth={1.35} aria-hidden="true" /></div>
            <div className="degree-details">
              <h3>{portfolio.identity.degree}</h3>
              <p>{portfolio.identity.college}</p>
              <div className="degree-meta">
                <span><CalendarDays size={17} aria-hidden="true" />{portfolio.identity.educationYears}</span>
                <span><MapPin size={17} aria-hidden="true" />Ghaziabad, India</span>
              </div>
            </div>
          </article>}
        </Page>

        <Page id="learning" title="The learning log" index={7}>
          {() => <>
            <p className="section-hint muted pop" style={{ "--delay": 1 }}>Transparency over hype. Here’s what I’m actively investing time into right now.</p>
            <div className="grid grid--learning">
              {portfolio.learningLog.map((item, i) => (
                <article className="card learning-card pop" key={item.title} style={{ "--delay": i + 1 }}>
                  <h3>{item.title}</h3>
                  <p className="muted">{item.detail}</p>
                  {item.comingSoon ? (
                    <span className="upcoming">Coming soon</span>
                  ) : (
                    <div className="learning-progress" role="progressbar" aria-label={item.title} aria-valuenow={item.progress}>
                      <div className="progress-track"><span style={{ width: `${item.progress}%` }} /></div>
                      <strong>{item.progress}%</strong>
                    </div>
                  )}
                </article>
              ))}
            </div>
            <blockquote className="learning-quote pop" style={{ "--delay": 4 }}>{portfolio.quotes.learning}</blockquote>
          </>}
        </Page>

        <Page id="certificates" title="Certificates & Credentials" index={8}>
          {() => <>
            <p className="section-hint muted pop" style={{ "--delay": 1 }}>{portfolio.quotes.certificateIntro}</p>
            <div className="grid grid--certificates">
              {portfolio.awards.map((award, i) => (
                <article className="card certificate-card pop" key={award.title} style={{ "--delay": i + 1 }}>
                  <div className="credential-meta"><ShieldCheck size={24} aria-hidden="true" />{award.date}</div>
                  <h3>{award.title}</h3>
                  <p className="muted">{award.issuer}</p>
                  <EvidenceLink item={award}>{award.label ?? "View credential"}</EvidenceLink>
                </article>
              ))}
            </div>
          </>}
        </Page>

        <Page id="contact" title="Let’s talk" index={9}>
          {() => <article className="card contact-card pop" style={{ "--delay": 1 }}>
            <div className="contact-intro">
              <h3 className="contact-heading">{portfolio.copy.contactHeading}</h3>
              <p>Open to AI/ML and software development internships.</p>
              <p className="muted">{portfolio.quotes.oldContact}</p>
              <div className="contact-actions">
                <a className="button button--primary" href={email.href}>
                  <Mail size={18} aria-hidden="true" /><span>{email.value}</span>
                </a>
                <a className="button button--light" href={portfolio.identity.resume} download><Download size={17} aria-hidden="true" /> Download resume</a>
              </div>
            </div>
            <div className="contact-directory">
              {portfolio.contact.filter(item => item !== email).map(item => <ContactLink key={item.label} item={item} />)}
            </div>
          </article>}
        </Page>
        <footer className="site-footer">© {new Date().getFullYear()} Samarth · {portfolio.copy.footer}</footer>
      </main>

      <Petals enabled={petalsEnabled} windEnabled={windEnabled} theme={theme} words={portfolio.petalSkillWords} controllerRef={petalsControllerRef} />
    </div>
  );
}
