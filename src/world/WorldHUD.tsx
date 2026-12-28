import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Mail,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import { TypewriterText } from '../components/TypewriterText';
import { SignatureWordmark } from '../components/SignatureWordmark';
import { CHAMBERS, type ChamberId } from './WorldCanvas';
import { type ExperimentMode } from './chambers/ExperimentsConstellation';
import { PROBLEM_ROADMAP_STEPS } from './chambers/ConnectionGateway';
import { JourneySpotlight } from './JourneySpotlight';
import { LaboratoryNodeDetail } from './LaboratoryArsenal';
import { RadialChamberDial } from './RadialChamberDial';

const EMAIL = 'kozomittuyuishi@gmail.com';
const GITHUB_URL = 'https://github.com/kozomittuyuishi-sudo';

type IdentityTab = 'AI' | 'UI' | 'CODE';

const AI_PROJECTS = projects.filter((p) => p.category === 'AI systems');
const AI_STACK = Array.from(new Set(AI_PROJECTS.flatMap((p) => p.stack)));

const UI_PROJECTS = projects.filter((p) => p.category === 'Web');
const UI_STACK = Array.from(new Set(UI_PROJECTS.flatMap((p) => p.stack)));

const CODE_EVOLUTION = [
  {
    stage: '01 · FOUNDATIONS',
    detail: 'Core programming in Python, Java, C/C++, HTML, CSS, and SQLite/PostgreSQL fundamentals.',
  },
  {
    stage: '02 · FULL-STACK & INTERFACE SYSTEMS',
    detail: 'Component-driven React, TypeScript, Vite, and Tailwind CSS paired with Node.js, Flask, and Spring Boot REST architectures.',
  },
  {
    stage: '03 · MODULAR AI ARCHITECTURE',
    detail: 'Layered executive/memory orchestration, provider-neutral LLM routing (Ollama & OpenRouter), and 110/110 validated module testing.',
  },
];

interface WorldHUDProps {
  activeChamber: ChamberId;
  onSelectChamber: (id: ChamberId) => void;
  activeProjectIndex: number;
  onSelectProject: (index: number) => void;
  experimentMode: ExperimentMode;
  onSelectExperimentMode: (mode: ExperimentMode) => void;
  experimentExploded: boolean;
  onToggleExperimentExploded: () => void;
  activeTechIndex: number;
  onSelectTech: (index: number) => void;
  activeJourneyIndex: number;
  onSelectJourney: (index: number) => void;
  activeChannelIndex: number;
  onSelectChannel: (index: number) => void;
  connRevealedCount: number;
  activeConnMilestone: number;
  onSelectConnMilestone: (index: number) => void;
}

export function WorldHUD({
  activeChamber,
  onSelectChamber,
  activeProjectIndex,
  onSelectProject,
  activeTechIndex,
  onSelectTech,
  experimentMode,
  onSelectExperimentMode,
  experimentExploded,
  onToggleExperimentExploded,
  activeJourneyIndex,
  onSelectJourney,
  activeChannelIndex,
  onSelectChannel,
  connRevealedCount,
  activeConnMilestone,
  onSelectConnMilestone,
}: WorldHUDProps) {
  const [copied, setCopied] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [identityTab, setIdentityTab] = useState<IdentityTab | null>(null);
  const [connectorPts, setConnectorPts] = useState<{
    path: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const expWrapRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const detailPanelRef = useRef<HTMLDivElement>(null);

  const chamberIndex = CHAMBERS.findIndex((c) => c.id === activeChamber);
  const currentProject = projects[activeProjectIndex] || projects[0];

  const filteredIndices = projects
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => categoryFilter === 'All' || p.category === categoryFilter);

  const updateConnector = () => {
    const wrap = expWrapRef.current;
    const row = rowRefs.current[activeProjectIndex];
    const panel = detailPanelRef.current;
    if (!wrap || !row || !panel || window.innerWidth <= 860) {
      setConnectorPts(null);
      return;
    }
    const wRect = wrap.getBoundingClientRect();
    const rRect = row.getBoundingClientRect();
    const pRect = panel.getBoundingClientRect();
    const x1 = rRect.right - wRect.left;
    const y1 = rRect.top + rRect.height / 2 - wRect.top;
    const x2 = pRect.left - wRect.left;
    const y2 = pRect.top + pRect.height * 0.5 - wRect.top;
    const midX = x1 + (x2 - x1) * 0.5;
    setConnectorPts({
      path: `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`,
      x1,
      y1,
      x2,
      y2,
    });
  };

  useLayoutEffect(() => {
    if (activeChamber !== 'experiments') return;
    const t1 = window.setTimeout(updateConnector, 30);
    const t2 = window.setTimeout(updateConnector, 240);
    const t3 = window.setTimeout(updateConnector, 500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [activeChamber, activeProjectIndex, categoryFilter]);

  useEffect(() => {
    if (activeChamber !== 'experiments') return;
    const wrap = expWrapRef.current;
    const ro = wrap ? new ResizeObserver(updateConnector) : null;
    if (wrap && ro) ro.observe(wrap);
    window.addEventListener('resize', updateConnector);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateConnector);
    };
  }, [activeChamber, activeProjectIndex]);

  async function copyEmail() {
    onSelectChannel(0);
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

        <div className="hud-top-actions">
          <div className="hud-coords" aria-live="polite">
            <span>CHAMBER {CHAMBERS[chamberIndex]?.index} / 06</span>
            <b>{CHAMBERS[chamberIndex]?.label}</b>
          </div>
        </div>
      </header>

      {/* Radial 6-Chamber Navigation Dial (replaces vertical rail) */}
      <RadialChamberDial activeChamber={activeChamber} onSelectChamber={onSelectChamber} />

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
                <TypewriterText as="span" text="Engineering," speedMs={36} delayMs={60} showCursor={false} />
                <br />
                <em>
                  <TypewriterText as="span" text="with intent." speedMs={38} delayMs={480} />
                </em>
              </h1>
              <SignatureWordmark text="Garikina Bhuvan Kiran" />
              <TypewriterText
                as="p"
                className="hud-lead"
                text="Software Developer · AI Systems Builder · UI/UX Designer. Entering a spatial engineering gallery of intelligent systems and handcrafted interfaces."
                speedMs={14}
                delayMs={900}
              />

              <div className="hud-actions">
                <button
                  type="button"
                  className="btn-bordeaux"
                  onClick={() => onSelectChamber('experiments')}
                >
                  Enter Experiments <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onSelectChamber('identity')}
                >
                  Explore Identity <ArrowRight size={14} />
                </button>
              </div>

              <div className="hud-meta-links">
                <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                  <Github size={14} /> GitHub <ArrowUpRight size={12} />
                </a>
                <button type="button" onClick={copyEmail}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}{' '}
                  {copied ? 'Copied' : EMAIL}
                </button>
              </div>
              <p className="hud-hint">DRAG TO ORBIT · SCROLL OR PRESS 1–6 TO NAVIGATE</p>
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
              <span className="hud-eyebrow">02 · IDENTITY · HOLOGRAPHIC INTELLIGENCE</span>
              <h2 className="hud-subtitle">
                A builder’s <em>mindset.</em>
              </h2>
              <TypewriterText
                as="p"
                className="hud-lead"
                text="I’m a third-year Computer Science Engineering student drawn to the space between a thoughtful interface and the system that makes it work."
                speedMs={14}
                delayMs={120}
              />
              <p className="hud-body">
                My work spans independent software engineering, AI and LLM applications, frontend
                and full-stack development, and UI/UX design. Always learning. Always building.
              </p>

              <div
                className="identity-pillars"
                role="tablist"
                aria-label="Identity pillars"
                onMouseLeave={() => setIdentityTab(null)}
              >
                {(
                  [
                    { id: 'AI', label: 'INTELLIGENT APPLICATIONS' },
                    { id: 'UI', label: 'DIGITAL EXPERIENCES' },
                    { id: 'CODE', label: 'INDEPENDENT ENGINEERING' },
                  ] as const
                ).map((pillar) => {
                  const isActive = identityTab === pillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`identity-pillar-btn ${isActive ? 'is-active' : ''}`}
                      onMouseEnter={() => setIdentityTab(pillar.id)}
                      onFocus={() => setIdentityTab(pillar.id)}
                      onBlur={(e) => {
                        if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
                          setIdentityTab(null);
                        }
                      }}
                      onClick={() => setIdentityTab(pillar.id)}
                    >
                      <strong>{pillar.id}</strong>
                      <span>{pillar.label}</span>
                    </button>
                  );
                })}
              </div>

              {identityTab && (
                <div key={identityTab} className="identity-detail-box">
                  {identityTab === 'AI' && (
                    <>
                      <div className="identity-metric-row">
                        <span className="hud-eyebrow">AI SYSTEMS PORTFOLIO</span>
                        <strong className="identity-count">
                          {String(AI_PROJECTS.length).padStart(2, '0')} <span>AI PROJECTS</span>
                        </strong>
                      </div>
                      <div className="lab-specimens">
                        {AI_STACK.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    </>
                  )}

                  {identityTab === 'UI' && (
                    <>
                      <div className="identity-metric-row">
                        <span className="hud-eyebrow">UI / UX & WEB INTERFACES</span>
                        <strong className="identity-count">
                          {String(UI_PROJECTS.length).padStart(2, '0')}{' '}
                          <span>UI / WEB PROJECTS</span>
                        </strong>
                      </div>
                      <div className="lab-specimens">
                        {UI_STACK.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    </>
                  )}

                  {identityTab === 'CODE' && (
                    <div className="code-evolution-list">
                      {CODE_EVOLUTION.map((item) => (
                        <div key={item.stage} className="code-evolution-item">
                          <span className="hud-eyebrow">{item.stage}</span>
                          <p>{item.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.section>
          )}

          {activeChamber === 'laboratory' && (
            <motion.section
              key="laboratory"
              className="lab-overlay-shell"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTechIndex >= 0 ? (
                <LaboratoryNodeDetail
                  nodeIndex={activeTechIndex}
                  onClose={() => onSelectTech(-1)}
                />
              ) : (
                <div className="lab-floating-prompt" aria-live="polite">
                  <span className="hud-eyebrow">
                    03 · LABORATORY · ENGINEERING ARSENAL
                  </span>
                  <p>SELECT ANY SATELLITE NODE TO INSPECT · DRAG TO ORBIT</p>
                </div>
              )}
            </motion.section>
          )}

          {activeChamber === 'experiments' && (
            <motion.section
              key="experiments"
              className="exp-index-shell"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={updateConnector}
            >
              <div className="exp-header-row">
                <span className="hud-eyebrow">
                  04 · EXPERIMENTS · {String(projects.length).padStart(2, '0')} EXHIBITS
                </span>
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
              </div>

              <div className="exp-three-col" ref={expWrapRef}>
                {connectorPts && (
                  <svg
                    className="exp-connector-svg"
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                      zIndex: 2,
                      overflow: 'visible',
                    }}
                  >
                    <path
                      d={connectorPts.path}
                      fill="none"
                      stroke="#85283B"
                      strokeWidth={1.5}
                      strokeOpacity={0.92}
                    />
                    <circle
                      cx={connectorPts.x1}
                      cy={connectorPts.y1}
                      r={3.5}
                      fill="#85283B"
                      stroke="#E5E0DC"
                      strokeWidth={1}
                    />
                    <circle
                      cx={connectorPts.x2}
                      cy={connectorPts.y2}
                      r={3.5}
                      fill="#85283B"
                      stroke="#E5E0DC"
                      strokeWidth={1}
                    />
                  </svg>
                )}

                {/* Left: Compact Vertically Stacked Rows (Number + Name) */}
                <div
                  className="exp-rows-col"
                  role="listbox"
                  aria-label="Projects"
                  onScroll={updateConnector}
                >
                  {filteredIndices.map(({ p, i }) => {
                    const isSelected = activeProjectIndex === i;
                    return (
                      <button
                        key={p.slug}
                        ref={(el) => {
                          rowRefs.current[i] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`exp-row-item ${isSelected ? 'is-selected' : ''}`}
                        onMouseEnter={() => onSelectProject(i)}
                        onFocus={() => onSelectProject(i)}
                        onClick={() => onSelectProject(i)}
                      >
                        <span className="exp-row-num">{String(i + 1).padStart(2, '0')}</span>
                        <span className="exp-row-name">{p.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Middle: Dedicated Project Detail Panel (adjacent to index so hover stays undisturbed) */}
                <div className="exp-detail-panel" ref={detailPanelRef}>
                  <div className="exp-detail-meta">
                    <span className="hud-eyebrow">
                      {currentProject.eyebrow} · {currentProject.category.toUpperCase()}
                    </span>
                    <span className="exp-detail-status">{currentProject.status}</span>
                  </div>
                  <h2 className="exp-detail-title">{currentProject.name}</h2>
                  <p className="exp-detail-desc">{currentProject.description}</p>
                  <p className="exp-detail-body">{currentProject.details}</p>
                  {currentProject.note && (
                    <div className="exp-arch-drawer">{currentProject.note}</div>
                  )}

                  <div className="lab-specimens">
                    {currentProject.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>

                  <div className="exp-detail-actions">
                    <Link className="btn-bordeaux" to={`/project/${currentProject.slug}`}>
                      Open Case Study <ArrowUpRight size={14} />
                    </Link>
                    {currentProject.repo && (
                      <a
                        className="btn-ghost"
                        href={currentProject.repo}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Github size={14} /> Repository <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Right: Large Interactive 3D Exhibition Stage (transparent over WorldCanvas) */}
                <div className="exp-stage-viewport">
                  <div className="exp-mode-bar" role="tablist" aria-label="3D visualization mode">
                    {(
                      [
                        { id: 'architecture', num: '01', label: 'Architecture' },
                        { id: 'constellation', num: '02', label: 'Constellation' },
                        { id: 'blueprint', num: '03', label: 'Blueprint' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={experimentMode === m.id}
                        className={`exp-mode-btn ${experimentMode === m.id ? 'is-active' : ''}`}
                        onClick={() => onSelectExperimentMode(m.id)}
                      >
                        <span className="exp-mode-num">{m.num}</span>
                        <span>{m.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="exp-stage-footer">
                    <span className="exp-stage-hint">
                      {experimentMode === 'architecture' &&
                        'EXPLODED 3D LAYERS · DRAG TO ROTATE'}
                      {experimentMode === 'constellation' &&
                        'ALL 08 PROJECTS IN ORBIT · CLICK NODE OR DRAG'}
                      {experimentMode === 'blueprint' &&
                        'TECHNICAL CAD EXHIBIT · DRAG TO INSPECT'}
                    </span>
                    {experimentMode === 'architecture' && (
                      <button
                        type="button"
                        className="exp-explode-toggle"
                        onClick={onToggleExperimentExploded}
                      >
                        {experimentExploded ? 'Assemble' : 'Explode'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {activeChamber === 'journey' && (
            <motion.section
              key="journey"
              className="journey-chamber-shell"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="journey-chamber-head">
                <span className="hud-eyebrow">05 · JOURNEY · CONTRIBUTIONS & LEADERSHIP</span>
                <h2 className="hud-subtitle">
                  Where I <em>contribute.</em>
                </h2>
              </div>

              <JourneySpotlight activeIndex={activeJourneyIndex} onSelect={onSelectJourney} />
            </motion.section>
          )}

          {activeChamber === 'connection' && (() => {
            const activeNode =
              activeConnMilestone >= 0 ? PROBLEM_ROADMAP_STEPS[activeConnMilestone] : null;
            return (
              <motion.section
                key="connection"
                className="chamber-panel panel-connection"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="hud-eyebrow">06 · CONNECTION · PROBLEM ROADMAP</span>
                <h2 className="hud-subtitle">
                  Have a good <em>problem to solve?</em>
                </h2>

                {activeNode ? (
                  <div className="living-node-detail" aria-live="polite">
                    <div className="living-node-meta">
                      <span>{activeNode.meta}</span>
                      <button
                        type="button"
                        className="living-node-close"
                        aria-label="Close step details"
                        onClick={() => onSelectConnMilestone(-1)}
                      >
                        ×
                      </button>
                    </div>
                    <h3>{activeNode.title}</h3>
                    <p>{activeNode.description}</p>
                  </div>
                ) : (
                  <p className="hud-lead">
                    {connRevealedCount > 0
                      ? 'Select any node along the 3D beam to inspect the problem-sharing step.'
                      : 'Tracing the 3D problem-sharing trajectory…'}
                  </p>
                )}

                <div className="hud-actions">
                  <a
                    className={activeChannelIndex === 0 ? 'btn-bordeaux' : 'btn-ghost'}
                    href={`mailto:${EMAIL}`}
                    onClick={() => {
                      onSelectChannel(0);
                      onSelectConnMilestone(2);
                    }}
                  >
                    <Mail size={14} /> {EMAIL}
                  </a>
                  <a
                    className={activeChannelIndex === 1 ? 'btn-bordeaux' : 'btn-ghost'}
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      onSelectChannel(1);
                      onSelectConnMilestone(2);
                    }}
                  >
                    <Github size={14} /> GitHub <ArrowUpRight size={13} />
                  </a>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      copyEmail();
                      onSelectConnMilestone(0);
                    }}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}{' '}
                    {copied ? 'Copied' : 'Copy email'}
                  </button>
                </div>
                <p className="hud-hint">CLICK A 3D NODE TO INSPECT · VIZAG, INDIA</p>
              </motion.section>
            );
          })()}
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
