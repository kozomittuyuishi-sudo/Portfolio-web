import { X } from 'lucide-react';

export interface ArsenalNode {
  id: string;
  code: string;
  label: string;
  summary: string;
  items?: string[];
  subgroups?: { title: string; items: string[] }[];
  workflow?: {
    primary: string;
    supporting: string;
    note: string;
  };
}

export const ARSENAL_NODES: ArsenalNode[] = [
  {
    id: 'programming',
    code: '01',
    label: 'Programming Foundations',
    summary: 'Core compiled and interpreted programming languages.',
    items: ['C', 'C++', 'Java', 'Python'],
  },
  {
    id: 'cs',
    code: '02',
    label: 'Computer Science Foundations',
    summary: 'Core algorithmic problem solving and relational data modeling.',
    items: ['Algorithms', 'Database Systems'],
  },
  {
    id: 'web',
    code: '03',
    label: 'Web & Application Engineering',
    summary: 'Frontend, full-stack web, and desktop application technologies.',
    items: [
      'React',
      'Vite',
      'HTML',
      'CSS',
      'JavaScript',
      'TypeScript',
      'TSX',
      'Electron',
      'Node.js',
      'Next.js',
    ],
  },
  {
    id: 'frameworks-3d',
    code: '04',
    label: 'Frameworks & 3D Development',
    summary: 'Web application frameworks and browser-based 3D graphics.',
    items: ['Angular', 'Vue.js', 'Flask (Python)', 'Three.js'],
  },
  {
    id: 'systems',
    code: '05',
    label: 'Systems Development',
    summary: 'Native runtime and lightweight desktop systems tooling.',
    items: ['Rust Runtime', 'Tauri 2'],
  },
  {
    id: 'ai-ecosystem',
    code: '06',
    label: 'AI Development Ecosystem',
    summary: 'Distinct categories of AI chatbots, local agents, CLI agents, and desktop agents.',
    subgroups: [
      { title: 'AI Chatbots', items: ['ChatGPT', 'Claude', 'Gemini'] },
      { title: 'Local Development Agents', items: ['Codex', 'Antigravity'] },
      {
        title: 'CLI Agents',
        items: ['Aider', 'Kiro', 'Goose', 'OpenCode', 'Qwen Code', 'Kilo', 'GitHub Copilot CLI'],
      },
      { title: 'Desktop Agent', items: ['Devin Desktop'] },
    ],
  },
  {
    id: 'workflow',
    code: '07',
    label: 'Development Workflow',
    summary: 'Terminal-first engineering environment.',
    items: ['Command-Line Operations'],
    workflow: {
      primary: 'PROFICIENT IN COMMAND-LINE OPERATIONS',
      supporting: 'Terminal-first development and project workflows.',
      note: 'Visual Studio Code and its extensions are not currently part of the established development workflow.',
    },
  },
];

export interface ArsenalTechItem {
  name: string;
  categoryIndex: number;
  categoryCode: string;
  categoryLabel: string;
  subgroupTitle?: string;
}

/**
 * All 36 individual technologies, AI tools, dev agents, and workflow environments
 * mapped 1:1 to the 3D Core-to-Node Star Topology.
 */
export const ALL_ARSENAL_TECH_NODES: ArsenalTechItem[] = ARSENAL_NODES.flatMap((cat, catIdx) => {
  if (cat.subgroups) {
    return cat.subgroups.flatMap((sg) =>
      sg.items.map((item) => ({
        name: item,
        categoryIndex: catIdx,
        categoryCode: cat.code,
        categoryLabel: cat.label,
        subgroupTitle: sg.title,
      }))
    );
  }
  return (cat.items ?? []).map((item) => ({
    name: item,
    categoryIndex: catIdx,
    categoryCode: cat.code,
    categoryLabel: cat.label,
  }));
});

interface LaboratoryNodeDetailProps {
  nodeIndex: number;
  onClose: () => void;
}

export function LaboratoryNodeDetail({ nodeIndex, onClose }: LaboratoryNodeDetailProps) {
  const tech = ALL_ARSENAL_TECH_NODES[nodeIndex];
  if (!tech) return null;
  const cat = ARSENAL_NODES[tech.categoryIndex];
  if (!cat) return null;

  return (
    <div className="chamber-panel panel-laboratory panel-arsenal" role="region" aria-label={tech.name}>
      <div className="arsenal-detail-top">
        <div>
          <span className="hud-eyebrow">
            {cat.code} · {cat.label.toUpperCase()}
            {tech.subgroupTitle ? ` · ${tech.subgroupTitle.toUpperCase()}` : ''}
          </span>
          <h2 className="hud-subtitle">{tech.name}</h2>
        </div>
        <button
          type="button"
          className="arsenal-close-btn"
          onClick={onClose}
          aria-label="Close node details"
        >
          <X size={15} />
        </button>
      </div>

      <p className="arsenal-summary">{cat.summary}</p>

      {cat.items && !cat.workflow && (
        <div className="lab-specimens">
          {cat.items.map((item) => (
            <span key={item} className={item === tech.name ? 'is-selected-pill' : ''}>
              {item}
            </span>
          ))}
        </div>
      )}

      {cat.subgroups && (
        <div className="arsenal-ai-grid">
          {cat.subgroups.map((sg) => (
            <div key={sg.title} className="arsenal-ai-group">
              <span className="arsenal-ai-title">{sg.title}</span>
              <div className="lab-specimens">
                {sg.items.map((item) => (
                  <span key={item} className={item === tech.name ? 'is-selected-pill' : ''}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {cat.workflow && (
        <div className="arsenal-workflow">
          <span className="hud-eyebrow">DEVELOPMENT WORKFLOW</span>
          <strong>{cat.workflow.primary}</strong>
          <p className="arsenal-workflow-sub">{cat.workflow.supporting}</p>
          <p className="arsenal-workflow-note">{cat.workflow.note}</p>
        </div>
      )}
    </div>
  );
}
