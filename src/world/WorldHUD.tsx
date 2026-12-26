import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import { CHAMBERS, type ChamberId } from './WorldCanvas';

const EMAIL = 'kozomittuyuishi@gmail.com';

const TECH_DISCIPLINES = [
  {
    code: 'NODE 01',
    title: 'Programming',
    subtitle: 'Core languages & systems foundations',
    items: ['Python', 'Java', 'C / C++', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    code: 'NODE 02',
    title: 'Frontend',
    subtitle: 'Interactive interfaces & visual systems',
    items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'UI/UX', 'Prototyping'],
  },
  {
    code: 'NODE 03',
    title: 'Backend & data',
    subtitle: 'APIs, persistence & service architecture',
    items: ['Node.js', 'Flask', 'REST APIs', 'SQLite', 'PostgreSQL'],
  },
  {
    code: 'NODE 04',
    title: 'AI & LLM',
    subtitle: 'Cognition, routing & local/cloud inference',
    items: ['LLM integration', 'Prompt engineering', 'Ollama', 'OpenRouter', 'Local & cloud inference'],
  },
  {
    code: 'NODE 05',
    title: 'Tools',
    subtitle: 'Workflow, version control & design',
    items: ['Git', 'GitHub', 'Figma', 'Qt', 'Kiro CLI', 'Gemini CLI', 'Aider'],
  },
];

const JOURNEY_ITEMS = [
  {
    date: 'SEP 2026 — PRESENT',
    org: 'RICOZ INNOVATION · VIZAG',
    role: 'UI/UX Head Developer',
    summary: 'UI/UX design and prototyping, alongside frontend development for applications and websites.',
  },
  {
    date: 'AICTE PROGRAM',
    org: 'AI CHATBOT INTERNSHIP',
    role: 'Team Lead · 5 members',
    summary: 'Led a five-member team through an AI chatbot internship project.',
  },
  {
    date: 'COMPETITION',
    org: 'SAMSUNG SOLVE FOR TOMORROW',
    role: 'Team Lead · 2 members',
    summary: 'Led a two-member team; cleared Phase 1.',
  },
];

interface WorldHUDProps {
  activeChamber: ChamberId;
  onSelectChamber: (id: ChamberId) => void;
  activeProjectIndex: number;
  onSelectProject: (index: number) => void;
  activeTechIndex: number;
  onSelectTech: (index: number) => void;
  materialRevealed: boolean;
  onToggleMaterial: () => void;
}

export function WorldHUD({
  activeChamber,
  onSelectChamber,
  activeProjectIndex,
  onSelectProject,
  activeTechIndex,
  onSelectTech,
  materialRevealed,
  onToggleMaterial,
}: WorldHUDProps) {
  const [copied, setCopied] = useState(false);
  const [archOpen, setArchOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const chamberIndex = CHAMBERS.findIndex((c) => c.id === activeChamber);
  const currentProject = projects[activeProjectIndex] || projects[0];
  const currentTech = TECH_DISCIPLINES[activeTechIndex] || TECH_DISCIPLINES[0];

  const filteredIndices = projects
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => categoryFilter === 'All' || p.category === categoryFilter);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="world-hud">
      {/* Top Spatial Identity Bar */}
      <header className="hud-topbar">
        <button
          type="button"
          className="hud-brand"
          onClick={() => onSelectChamber('arrival')}
          aria-label="Return to Arrival chamber"
        >
          <span className="hud-monogram">B</span>
          <span>
            <strong>BHUVAN KIRAN</strong>
            <small>INDEPENDENT ENGINEERING STUDIO</small>
          </span>
        </button>

        <div className="hud-coords" aria-live="polite">
          <span>CHAMBER {CHAMBERS[chamberIndex]?.index} / 06</span>
          <b>{CHAMBERS[chamberIndex]?.label}</b>
        </div>
      </header>

      {/* Right Spatial Chamber Rail */}
      <nav className="hud-rail" aria-label="3D Exhibition Chambers">
        {CHAMBERS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={activeChamber === c.id ? 'rail-node is-active' : 'rail-node'}
            onClick={() => onSelectChamber(c.id)}
            aria-current={activeChamber === c.id ? 'step' : undefined}
          >
            <span className="rail-num">{c.index}</span>
            <span className="rail-label">{c.label}</span>
          </button>
        ))}
      </nav>

      {/* Active Chamber Content Overlay */}
      <main className="hud-stage">
        <AnimatePresence mode="wait">
          {activeChamber === 'arrival' && (
            <motion.section
              key="arrival"
              className="chamber-panel panel-arrival"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hud-eyebrow">01 · ARRIVAL · VIZAG, INDIA</span>
              <h1 className="hud-title">
                Engineering,
                <br />
                <em>with intent.</em>
              </h1>
              <p className="hud-name">GARIKINA BHUVAN KIRAN</p>
              <p className="hud-lead">
                Software Developer · AI Systems Builder · UI/UX Designer. Entering an interactive
                architectural space of intelligent systems and handcrafted interfaces.
              </p>

              <div className="hud-actions">
                <button type="button" className="btn-bordeaux" onClick={onToggleMaterial}>
                  <Sparkles size={14} />
                  {materialRevealed ? 'Inspect wireframe sketch' : 'Materialize Bordeaux 058 A'}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onSelectChamber('experiments')}
                >
                  Enter Experiments <ArrowDown size={14} />
                </button>
              </div>

              <div className="hud-meta-links">
                <a href="https://github.com/kozomittuyuishi-sudo" target="_blank" rel="noreferrer">
                  <Github size={14} /> GitHub <ArrowUpRight size={12} />
                </a>
                <button type="button" onClick={copyEmail}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}{' '}
                  {copied ? 'Copied' : EMAIL}
                </button>
              </div>
              <p className="hud-hint">DRAG SCULPTURE TO ORBIT · SCROLL OR USE 1–6 TO NAVIGATE</p>
            </motion.section>
          )}

          {activeChamber === 'identity' && (
            <motion.section
              key="identity"
              className="chamber-panel panel-identity"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hud-eyebrow">02 · IDENTITY · ARCHITECTURAL THESIS</span>
              <h2 className="hud-subtitle">
                A builder’s <em>mindset.</em>
              </h2>
              <p className="hud-lead">
                I’m a third-year Computer Science Engineering student drawn to the space between a
                thoughtful interface and the system that makes it work.
              </p>
              <p className="hud-body">
                My work spans independent software engineering, AI and LLM applications, frontend
                and full-stack development, and UI/UX design. Always learning. Always building.
              </p>

              <div className="identity-pillars">
                <div>
                  <strong>AI</strong>
                  <span>INTELLIGENT APPLICATIONS</span>
                </div>
                <div>
                  <strong>UI</strong>
                  <span>DIGITAL EXPERIENCES</span>
                </div>
                <div>
                  <strong>CODE</strong>
                  <span>INDEPENDENT ENGINEERING</span>
                </div>
              </div>
            </motion.section>
          )}

          {activeChamber === 'laboratory' && (
            <motion.section
              key="laboratory"
              className="chamber-panel panel-laboratory"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hud-eyebrow">03 · LABORATORY · CLICK 3D NODES OR SELECT</span>
              <h2 className="hud-subtitle">
                Tools of the <em>trade.</em>
              </h2>

              <div className="lab-selector" role="tablist" aria-label="Technical disciplines">
                {TECH_DISCIPLINES.map((d, idx) => (
                  <button
                    key={d.code}
                    type="button"
                    role="tab"
                    aria-selected={activeTechIndex === idx}
                    className={activeTechIndex === idx ? 'lab-tab is-active' : 'lab-tab'}
                    onClick={() => onSelectTech(idx)}
                  >
                    <span>{d.code}</span>
                    <b>{d.title}</b>
                  </button>
                ))}
              </div>

              <div className="lab-specimen-box">
                <span className="hud-eyebrow">{currentTech.subtitle}</span>
                <div className="lab-specimens">
                  {currentTech.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            </motion.section>
          )}

          {activeChamber === 'experiments' && (
            <motion.section
              key="experiments"
              className="chamber-panel panel-experiments"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="exp-filters" role="group" aria-label="Filter exhibits">
                {['All', 'AI systems', 'Web', 'Applications'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={categoryFilter === cat ? 'is-active' : ''}
                    onClick={() => {
                      setCategoryFilter(cat);
                      const first = projects.findIndex((p) => cat === 'All' || p.category === cat);
                      if (first >= 0) onSelectProject(first);
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="hud-eyebrow">
                {currentProject.eyebrow} · {currentProject.status.toUpperCase()}
              </span>
              <h2 className="hud-subtitle">{currentProject.name}</h2>
              <p className="hud-lead">{currentProject.description}</p>

              {archOpen && (
                <div className="exp-arch-drawer">
                  <p>{currentProject.details}</p>
                  {currentProject.note && <small>{currentProject.note}</small>}
                </div>
              )}

              <div className="lab-specimens">
                {currentProject.stack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>

              <div className="hud-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setArchOpen((v) => !v)}
                >
                  <Layers size={14} /> {archOpen ? 'Hide details' : 'Inspect architecture'}
                </button>
                <Link className="btn-bordeaux" to={`/project/${currentProject.slug}`}>
                  Open Case Study <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="exp-switcher">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() => {
                    const pos = filteredIndices.findIndex((x) => x.i === activeProjectIndex);
                    const prev =
                      filteredIndices[(pos - 1 + filteredIndices.length) % filteredIndices.length];
                    if (prev) onSelectProject(prev.i);
                  }}
                >
                  <ArrowLeft size={14} /> Prev
                </button>
                <div className="exp-dots">
                  {filteredIndices.map(({ p, i }) => (
                    <button
                      key={p.slug}
                      type="button"
                      className={i === activeProjectIndex ? 'is-active' : ''}
                      onClick={() => onSelectProject(i)}
                      aria-label={`Select ${p.name}`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() => {
                    const pos = filteredIndices.findIndex((x) => x.i === activeProjectIndex);
                    const next = filteredIndices[(pos + 1) % filteredIndices.length];
                    if (next) onSelectProject(next.i);
                  }}
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </motion.section>
          )}

          {activeChamber === 'journey' && (
            <motion.section
              key="journey"
              className="chamber-panel panel-journey"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hud-eyebrow">05 · JOURNEY · EXPERIENCE & LEADERSHIP</span>
              <h2 className="hud-subtitle">
                Where I <em>contribute.</em>
              </h2>
              <div className="journey-list">
                {JOURNEY_ITEMS.map((item) => (
                  <article key={item.role} className="journey-card">
                    <span className="hud-eyebrow">
                      {item.date} · {item.org}
                    </span>
                    <h3>{item.role}</h3>
                    <p>{item.summary}</p>
                  </article>
                ))}
              </div>
              <p className="hud-body">
                Good engineering is a team sport. I value clear thinking, shared ownership, and the
                patience to get the details right.
              </p>
            </motion.section>
          )}

          {activeChamber === 'connection' && (
            <motion.section
              key="connection"
              className="chamber-panel panel-connection"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="hud-eyebrow">06 · CONNECTION · START A CONVERSATION</span>
              <h2 className="hud-subtitle">
                Have a good
                <br />
                <em>problem to solve?</em>
              </h2>
              <p className="hud-lead">
                I’m open to thoughtful collaborations, interesting engineering challenges, and
                conversations about building useful things.
              </p>
              <div className="hud-actions">
                <a className="btn-bordeaux" href={`mailto:${EMAIL}`}>
                  {EMAIL} <ArrowUpRight size={14} />
                </a>
                <button type="button" className="btn-ghost" onClick={copyEmail}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}{' '}
                  {copied ? 'Copied address' : 'Copy address'}
                </button>
              </div>
              <div className="hud-meta-links">
                <a href="https://github.com/kozomittuyuishi-sudo" target="_blank" rel="noreferrer">
                  <Github size={14} /> GitHub <ArrowUpRight size={12} />
                </a>
                <span>VIZAG, ANDHRA PRADESH, INDIA</span>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Spatial Progress & Controls */}
      <footer className="hud-footer">
        <div className="hud-progress-track" aria-hidden="true">
          <div
            className="hud-progress-fill"
            style={{ width: `${((chamberIndex + 1) / CHAMBERS.length) * 100}%` }}
          />
        </div>
        <div className="hud-footer-row">
          <span>OBSIDIAN BORDEAUX · 3D ENGINEERING GALLERY</span>
          <div className="hud-step-btns">
            <button
              type="button"
              disabled={chamberIndex === 0}
              onClick={() => onSelectChamber(CHAMBERS[chamberIndex - 1].id)}
            >
              ← PREV CHAMBER
            </button>
            <button
              type="button"
              disabled={chamberIndex === CHAMBERS.length - 1}
              onClick={() => onSelectChamber(CHAMBERS[chamberIndex + 1].id)}
            >
              NEXT CHAMBER →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
