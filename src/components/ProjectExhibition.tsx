import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { projects, type Project } from '../data/projects';

const CATEGORIES = ['All', 'AI systems', 'Web', 'Applications'] as const;

function ExhibitCard({ project, index, featured }: { project: Project; index: number; featured?: boolean }) {
  const reducedMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.article
      className={`exhibit-card ${featured ? 'is-featured' : ''} ${expanded ? 'is-expanded' : ''}`}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="exhibit-frame-edge" aria-hidden="true" />
      <div className="exhibit-header">
        <span className="exhibit-index">EXHIBIT {String(index + 1).padStart(2, '0')}</span>
        <span className="exhibit-status">
          <i aria-hidden="true" />
          {project.status}
        </span>
      </div>

      <div className="exhibit-body">
        <span className="eyebrow exhibit-eyebrow">{project.eyebrow}</span>
        <h3 className="exhibit-title">{project.name}</h3>
        <p className="exhibit-desc">{project.description}</p>

        {expanded && (
          <div className="exhibit-details">
            <p>{project.details}</p>
            {project.note && <div className="exhibit-note">{project.note}</div>}
          </div>
        )}

        <div className="exhibit-stack">
          {project.stack.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      </div>

      <div className="exhibit-footer">
        <button
          type="button"
          className="exhibit-toggle"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          <Layers size={13} />
          {expanded ? 'Hide architecture' : 'Inspect architecture'}
        </button>

        <Link className="exhibit-link" to={`/project/${project.slug}`}>
          Case study <ArrowUpRight size={15} />
        </Link>
      </div>
    </motion.article>
  );
}

export function ProjectExhibition() {
  const [filter, setFilter] = useState<string>('All');

  const filtered = useMemo(
    () => projects.filter((p) => filter === 'All' || p.category === filter),
    [filter]
  );

  return (
    <div className="exhibition-shell">
      <div className="exhibition-toolbar">
        <div className="filters" role="group" aria-label="Filter projects">
          {CATEGORIES.map((c) => {
            const count =
              c === 'All' ? projects.length : projects.filter((p) => p.category === c).length;
            return (
              <button
                key={c}
                type="button"
                className={filter === c ? 'selected' : ''}
                onClick={() => setFilter(c)}
              >
                {c}
                <sup>{String(count).padStart(2, '0')}</sup>
              </button>
            );
          })}
        </div>
        <div className="exhibition-meta">
          <Sparkles size={13} />
          <span>{String(filtered.length).padStart(2, '0')} EXHIBITS DISPLAYED</span>
        </div>
      </div>

      <div className="exhibition-grid">
        {filtered.map((project, index) => (
          <ExhibitCard
            key={project.slug}
            project={project}
            index={index}
            featured={filter === 'All' && index === 0}
          />
        ))}
      </div>
    </div>
  );
}
