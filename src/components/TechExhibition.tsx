import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type TechGroup = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  items: string[];
};

const TECH_GROUPS: TechGroup[] = [
  {
    id: 'programming',
    code: 'SPEC. 01',
    title: 'Programming',
    subtitle: 'Core languages & systems foundations',
    items: ['Python', 'Java', 'C / C++', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    id: 'frontend',
    code: 'SPEC. 02',
    title: 'Frontend',
    subtitle: 'Interactive interfaces & visual systems',
    items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'UI/UX', 'Prototyping'],
  },
  {
    id: 'backend',
    code: 'SPEC. 03',
    title: 'Backend & data',
    subtitle: 'APIs, persistence & service architecture',
    items: ['Node.js', 'Flask', 'REST APIs', 'SQLite', 'PostgreSQL'],
  },
  {
    id: 'ai',
    code: 'SPEC. 04',
    title: 'AI & LLM',
    subtitle: 'Cognition, routing & local/cloud inference',
    items: ['LLM integration', 'Prompt engineering', 'Ollama', 'OpenRouter', 'Local & cloud inference'],
  },
  {
    id: 'tools',
    code: 'SPEC. 05',
    title: 'Tools',
    subtitle: 'Workflow, version control & design',
    items: ['Git', 'GitHub', 'Figma', 'Qt', 'Kiro CLI', 'Gemini CLI', 'Aider'],
  },
];

export function TechExhibition() {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('all');

  const visibleGroups =
    activeId === 'all' ? TECH_GROUPS : TECH_GROUPS.filter((g) => g.id === activeId);

  return (
    <div className="tech-exhibition">
      <div className="tech-tabs" role="tablist" aria-label="Filter technical disciplines">
        <button
          type="button"
          role="tab"
          aria-selected={activeId === 'all'}
          className={activeId === 'all' ? 'tech-tab is-active' : 'tech-tab'}
          onClick={() => setActiveId('all')}
        >
          All Disciplines <sup>05</sup>
        </button>
        {TECH_GROUPS.map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={activeId === group.id}
            className={activeId === group.id ? 'tech-tab is-active' : 'tech-tab'}
            onClick={() => setActiveId(group.id)}
          >
            {group.title}
          </button>
        ))}
      </div>

      <div className="tech-pedestals">
        {visibleGroups.map((group, idx) => (
          <motion.div
            key={group.id}
            className="tech-pedestal"
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="tech-pedestal-head">
              <span className="tech-code">{group.code}</span>
              <h3>{group.title}</h3>
              <p>{group.subtitle}</p>
            </div>
            <div className="tech-specimens">
              {group.items.map((item) => (
                <span key={item} className="tech-specimen">
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
