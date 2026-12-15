import { useCallback, useEffect, useRef, useState } from "react";
import { portfolio } from "./data/portfolio";
import Scene from "./components/Scene";
import Petals from "./components/Petals";
import TopBarToggles from "./components/TopBarToggles";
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


function Cloud({ className = "", top = "12%", delay = "0s" }) {
  return <span className={`cloud ${className}`} aria-hidden="true" style={{ "--cloud-top": top, "--cloud-delay": delay }} />;
}

function BlossomBranch() {
  return (
    <svg className="blossom-branch" viewBox="0 0 380 220" aria-hidden="true">
      <path d="M380 20 C300 40 250 70 160 60 S60 100 20 170" fill="none" stroke="var(--text)" strokeWidth="14" strokeLinecap="round" />
      <path d="M380 20 C300 40 250 70 160 60 S60 100 20 170" fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round" />
      <g fill="var(--blossom-mid)" stroke="var(--text)" strokeWidth="3">
        <circle cx="300" cy="44" r="20" /><circle cx="240" cy="70" r="24" /><circle cx="170" cy="56" r="20" />
        <circle cx="110" cy="96" r="22" /><circle cx="60" cy="140" r="18" /><circle cx="340" cy="90" r="16" />
      </g>
      <g fill="var(--card)" opacity=".7"><circle cx="294" cy="38" r="5" /><circle cx="234" cy="63" r="6" /><circle cx="104" cy="90" r="5" /></g>
    </svg>
  );
}

function Avatar() {
  return (
    <div className="avatar-wrap pop" style={{ "--delay": 3 }}>
      <button className="avatar-button" aria-label="Samarth Sharma profile photo">
        <img className="profile-photo" src="/profile.png" alt="Samarth Sharma" />
      </button>
    </div>
  );
}

function Page({ id, title, index, children, clouds = false }) {
  const isVisible = usePageReveal(id);
  return (
    <section id={id} className={`page ${isVisible ? "is-visible" : ""}`} aria-labelledby={`${id}-title`}>
      {clouds && <><Cloud top="11%" /><Cloud className="cloud--second" top="68%" delay="-18s" /></>}
      <div className="page-content">
        <h2 className="title-chip pop" id={`${id}-title`} style={{ "--delay": 0 }}>{title}</h2>
        <div className="page-body">{children(index)}</div>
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

function CountUp({ metric, active }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const started = performance.now();
    let frame;
    function tick(now) {
      const progress = Math.min(1, (now - started) / 1100);
      setCount(Math.round(metric.value * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, metric.value]);
  return <><b className="stat-value">{count}{metric.suffix}</b><span>{metric.label}</span></>;
}

function ProjectCard({ project, index }) {
  const [flipped, setFlipped] = useState(false);
  const activeLinks = project.links.filter((link) => !link.href.startsWith("TODO:"));
  return (
    <article className="project-wrap pop" style={{ "--delay": index + 1 }}>
      <button className={`flip-card ${flipped ? "is-flipped" : ""}`} onClick={() => setFlipped((value) => !value)} aria-pressed={flipped} aria-label={`${project.name}: ${flipped ? "show project overview" : "show project details"}`}>
        <span className="flip-inner">
          <span className="flip-face flip-front card">
            <span className="project-heading">{project.name}</span>
            <span className="muted project-subtitle">{project.subtitle}</span>
            <span className="tag-row">{project.stack.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</span>
            <span className="tag tag--accent">{project.badge}{project.year ? ` · ${project.year}` : ""}</span>
            <span className="flip-hint">Click, Enter or Space to flip</span>
          </span>
          <span className="flip-face flip-back card">
            {project.description && <span className="project-description">{project.description}</span>}
            {project.bullets && <ul>{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          </span>
        </span>
      </button>
      {activeLinks.length > 0 && <div className="project-links">{activeLinks.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</div>}
    </article>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [theme, setTheme] = useState(readStoredTheme);
  const [windEnabled, setWindEnabled] = useState(() => readStoredBoolean("portfolio-wind", true));
  const [petalsEnabled, setPetalsEnabled] = useState(() => readStoredBoolean("portfolio-petals", true));
  const pageRoot = useRef(null);
  const petalsControllerRef = useRef(null);
  const heroVisible = usePageReveal("home");
  const aboutVisible = activePage === "about";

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
    if (!petalsEnabled || event.target.closest(".topbar, .dot-nav")) return;
    petalsControllerRef.current?.burst(event.clientX, event.clientY, 22);
  }

  useEffect(() => {
    const root = pageRoot.current;
    if (!root) return undefined;
    const targets = root.querySelectorAll(".page");
    const observer = new IntersectionObserver((entries) => {
      const mostVisible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (mostVisible) setActivePage(mostVisible.target.id);
    }, { root, threshold: [0, 0.1, 0.35, 0.55, 0.75] });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="portfolio-shell" onClick={handleShellClick}>
      <header className="topbar" aria-label="Site controls">
        <a className="logo-chip" href="#home" aria-label="Samarth Sharma home">SS</a>
        <TopBarToggles theme={theme} onToggleTheme={handleThemeChange} petalsEnabled={petalsEnabled} onTogglePetals={() => setPetalsEnabled((enabled) => !enabled)} windEnabled={windEnabled} onToggleWind={() => setWindEnabled((enabled) => !enabled)} />
      </header>

      <nav className="dot-nav" aria-label="Page navigation">
        {pages.map((page) => <a key={page.id} className={activePage === page.id ? "active" : ""} href={`#${page.id}`} aria-label={page.label} title={page.label} />)}
      </nav>

      <Scene sections={pages} activePage={activePage} theme={theme} petalsEnabled={petalsEnabled} petalsControllerRef={petalsControllerRef} />

      <main id="sc" ref={pageRoot} className="site-scroll">
        <section id="home" className={`page page--hero ${heroVisible ? "is-visible" : ""}`} aria-labelledby="home-title">
          <Cloud top="12%" /><Cloud className="cloud--second" top="61%" delay="-18s" /><BlossomBranch />
          <div className="page-content hero-content">
            <div className="hero-copy">
              <div className="tag-row pop" style={{ "--delay": 0 }}>
                <span className="tag tag--accent">{portfolio.identity.availability}</span><span className="tag">AI Engineer Trainee</span><span className="tag">Full-stack developer</span><span className="tag">{portfolio.identity.location}</span>
              </div>
              <h1 className="hero-title pop" id="home-title" style={{ "--delay": 1 }}>{portfolio.identity.name}</h1>
              <p className="hero-summary pop" style={{ "--delay": 2 }}>{portfolio.identity.summary}</p>
              <p className="hero-tagline muted pop" style={{ "--delay": 3 }}>{portfolio.identity.legacyTagline}</p>
              <div className="hero-actions pop" style={{ "--delay": 3 }}>
                <a className="button button--primary" href="#about">Start the tour</a>
                <a className="button button--light" href="#projects">View my work</a>
                <a className="button button--light" href={portfolio.identity.resume} download>Download resume</a>
                <a className="button button--light" href="#contact">Get in touch</a>
                <a className="button button--light" href="#contact">Say hello</a>
              </div>
            </div>
            <Avatar />
          </div>
        </section>

        <Page id="about" title="About me" index={1} clouds>
          {(index) => <>
            <div className="grid grid--about">
              <article className="card pop" style={{ "--delay": index }}>
                <p>{portfolio.identity.summary}</p>
                <p className="muted">{portfolio.identity.degree}, graduating 2027.</p>
                <p className="muted">{portfolio.identity.tagline}</p>
              </article>
              <div className="card stats-card pop" style={{ "--delay": index + 1 }} aria-label="Project impact statistics">
                {portfolio.stats.map((metric) => <div className="stat" key={metric.label}><CountUp key={`${metric.label}-${activePage}`} metric={metric} active={aboutVisible} /></div>)}
              </div>
            </div>
            <p className="legacy-stats muted pop" style={{ "--delay": index + 2 }}>
              Original site stats: {portfolio.legacyStats.map((stat) => `${stat.value} ${stat.label}`).join(" · ")}
            </p>
          </>}
        </Page>

        <Page id="experience" title="Work experience" index={2} clouds>
          {(index) => <div className="speech-list">
            {portfolio.experience.map((role, i) => <article className="card speech-card pop" key={role.company} style={{ "--delay": index + i }}>
              <div className="experience-heading"><h3>{role.company} · {role.role}</h3><span className="muted">{role.period}</span></div>
              <ul>{role.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            </article>)}
          </div>}
        </Page>

        <Page id="skills" title="Tech skills" index={3}>
          {(index) => <>
            <span className="eyebrow pop" style={{ "--delay": index }}>{portfolio.copy.skillsEyebrow}</span>
            <h3 className="legacy-heading pop" style={{ "--delay": index }}>{portfolio.copy.skillsOriginalHeading}</h3>
            <p className="section-hint muted pop" style={{ "--delay": index }}>{portfolio.copy.skillsIntro}</p>
            <article className="card skill-card pop" style={{ "--delay": index }}>
              {portfolio.skills.map((group, groupIndex) => <div className="skill-group" key={group.category}>
                <h3>{group.category}</h3>
              <div className="bubble-list">{group.items.map((skill, itemIndex) => <button className="skill-bubble" key={skill} style={{ "--bubble-index": groupIndex + itemIndex }} onClick={(event) => { event.stopPropagation(); if (petalsEnabled) petalsControllerRef.current?.burst(event.clientX, event.clientY, 18); }}>{skill}</button>)}</div>
              </div>)}
            </article>
            <div className="legacy-skills pop" style={{ "--delay": index + 1 }}>
              <h3>Original learning groups</h3>
              <div className="grid grid--legacy">{portfolio.legacySkillGroups.map((group) => <article className="card legacy-skill-card" key={group.category}><h4>{group.category}</h4><p className="muted">{group.description}</p><div className="tag-row">{group.items.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></article>)}</div>
            </div>
          </>}
        </Page>

        <Page id="projects" title="Projects" index={4} clouds>
          {(index) => <>
            <span className="eyebrow pop" style={{ "--delay": index }}>{portfolio.copy.projectsEyebrow}</span>
            <h3 className="legacy-heading pop" style={{ "--delay": index }}>{portfolio.copy.projectsOriginalHeading}</h3>
            <p className="section-hint muted pop" style={{ "--delay": index }}>{portfolio.copy.projectsIntro} Flip a card to read the project details.</p>
            <div className="grid grid--projects">{portfolio.projects.map((project, i) => <ProjectCard project={project} index={index + i} key={project.name} />)}</div>
          </>}
        </Page>

        <Page id="wins" title="Wins and badges" index={5}>
          {(index) => <>
            <h3 className="legacy-heading pop" style={{ "--delay": index }}>{portfolio.copy.winsOriginalHeading}</h3>
            <p className="section-hint muted pop" style={{ "--delay": index }}>{portfolio.copy.achievementsIntro}</p>
            <div className="grid grid--wins">
              {portfolio.hackathons.map((win, i) => <article className="card win-card pop" key={win.name} style={{ "--delay": index + i + 1 }}>
                <span className="win-icon" aria-hidden="true">{i === 0 ? "🏆" : "🥉"}</span>
                <p className="win-result">{win.result}</p><h3>{win.name}</h3><p>{win.details}</p><p className="muted">{win.legacyDescription}</p>
                <div className="tag-row">{win.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
              </article>)}
              <article className="card win-card pop" style={{ "--delay": index + 3 }}>
                <span className="win-icon" aria-hidden="true">☁️</span><h3>AWS Academy Graduate</h3>
                <p className="muted">{portfolio.awards[0].title} · {portfolio.awards[0].detail}</p>
                <p className="muted">{portfolio.awards[1].title} · {portfolio.awards[1].detail}</p>
              </article>
              <article className="card win-card pop" style={{ "--delay": index + 4 }}>
                <span className="win-icon" aria-hidden="true">🔐</span><h3>{portfolio.awards[2].title}</h3><p className="muted">{portfolio.awards[2].detail}</p>
              </article>
            </div>
          </>}
        </Page>

        <Page id="education" title="Education" index={6} clouds>
          {(index) => <article className="card education-card pop" style={{ "--delay": index + 1 }}>
            <h3>{portfolio.identity.college}</h3><p>{portfolio.identity.degree}</p><p className="muted">Ghaziabad, India · {portfolio.identity.educationYears}</p>
          </article>}
        </Page>

        <Page id="learning" title="The learning log" index={7}>
          {(index) => <>
            <span className="eyebrow pop" style={{ "--delay": index }}>{portfolio.copy.learningEyebrow}</span>
            <p className="section-hint muted pop" style={{ "--delay": index }}>Transparency over hype. Here’s what I’m actively investing time into right now.</p>
            <div className="grid grid--learning">{portfolio.learningLog.map((item, i) => <article className="card learning-card pop" key={item.title} style={{ "--delay": index + i + 1 }}>
              <div className="learning-heading"><h3>{item.title}</h3><span className="muted">{item.comingSoon ? "Coming soon" : `${item.progress}%`}</span></div>
              <p className="muted">{item.detail}</p>
              {!item.comingSoon && <div className="progress-track" aria-label={`${item.progress}% progress`}><span style={{ width: `${item.progress}%` }} /></div>}
            </article>)}</div>
            <blockquote className="learning-quote pop" style={{ "--delay": index + 4 }}>{portfolio.quotes.learning}</blockquote>
          </>}
        </Page>

        <Page id="certificates" title="Certificates & Credentials" index={8} clouds>
          {(index) => <><p className="section-hint muted pop" style={{ "--delay": index }}><strong>{portfolio.copy.certificateEyebrow}</strong> · {portfolio.quotes.certificateIntro}</p><div className="grid grid--certificates">{portfolio.awards.slice(3).map((award, i) => <article className="card certificate-card pop" key={award.title + award.detail} style={{ "--delay": index + i + 1 }}>
            <h3>{award.title}</h3><p className="muted">{award.detail}</p>{award.href.startsWith("TODO:") ? <span className="muted">Credential link to confirm</span> : <a href={award.href} target="_blank" rel="noreferrer">View credential ↗</a>}
          </article>)}</div></>}
        </Page>

        <Page id="contact" title="Let’s talk" index={9}>
          {(index) => <article className="card contact-card pop" style={{ "--delay": index + 1 }}>
            <h3 className="contact-heading">{portfolio.copy.contactHeading}</h3>
            <p>Open to AI/ML and software development internships.</p><p className="muted">{portfolio.quotes.oldContact}</p>
            <div className="contact-buttons">{portfolio.contact.map((item) => <a className="button button--primary" key={item.label} href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined}>{item.label}</a>)}</div>
          </article>}
        </Page>
        <footer className="site-footer">© {new Date().getFullYear()} Samarth · {portfolio.copy.footer}</footer>
      </main>

      <Petals enabled={petalsEnabled} windEnabled={windEnabled} theme={theme} words={portfolio.petalSkillWords} controllerRef={petalsControllerRef} />

    </div>
  );
}
