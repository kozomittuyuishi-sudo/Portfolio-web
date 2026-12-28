export type Project = {
  slug: string;
  name: string;
  eyebrow: string;
  category: string;
  status: string;
  description: string;
  details: string;
  stack: string[];
  note?: string;
  repo?: string;
  needsReview?: boolean;
};

export const projects: Project[] = [
  {
    slug: 'ambient-guidance',
    name: 'AG — Ambient Guidance',
    eyebrow: '01 / INTELLIGENCE',
    category: 'AI systems',
    status: 'Status to confirm',
    description:
      'A modular, context-aware personal AI assistant designed around cognition, continuity and control.',
    details:
      'Ambient Guidance organizes assistance into distinct layers: executive processing, working memory, conversation management, brain dispatching, response processing, cognitive components, storage management and control. The architecture has documented validation across 16 verified modules.',
    stack: ['Python', 'AI / LLM', 'Ollama', 'OpenRouter', 'Systems architecture'],
    note: '110 / 110 documented tests passing across 16 verified modules.',
    needsReview: true,
  },
  {
    slug: 'pluggit',
    name: 'Pluggit',
    eyebrow: '02 / DEVELOPER TOOLS',
    category: 'AI systems',
    status: 'Status to confirm',
    description: 'An AI-powered repository learning and contribution platform, formerly Mentora.',
    details:
      'Pluggit explores how repository analysis, dependency and framework detection, commit history and architecture understanding can support practical recommendations for developers.',
    stack: ['Python', 'GitHub API', 'LLM integration'],
    needsReview: true,
  },
  {
    slug: 'j-regulator',
    name: 'J-Regulator',
    eyebrow: '03 / INFRASTRUCTURE',
    category: 'AI systems',
    status: 'Status to confirm',
    description:
      'Provider-neutral AI model routing and regulation built around continuity and recoverability.',
    details:
      'A routing system exploring mock-first provider paths, durable continuity and safe recovery when tools or providers fail.',
    stack: ['Python', 'CLI', 'AI model orchestration'],
    repo: 'https://github.com/kozomittuyuishi-sudo/J-regltr',
    needsReview: true,
  },
  {
    slug: 'dev-hub',
    name: 'Dev Hub',
    eyebrow: '04 / DESKTOP',
    category: 'Applications',
    status: 'Concept',
    description:
      'A desktop project-control dashboard concept for repositories and local workspaces.',
    details:
      'The concept brings repository activity, local project directories and implementation progress into one desktop workspace.',
    stack: ['Electron', 'React', 'Vite', 'Node.js', 'SQLite', 'GitHub API'],
    needsReview: true,
  },
  {
    slug: 'skillbarter',
    name: 'SkillBarter / Next',
    eyebrow: '05 / COLLABORATION',
    category: 'Web',
    status: 'Status to confirm',
    description:
      'A collaborative skill-exchange application with frontend UI implementation and migration work.',
    details:
      'A peer-to-peer learning experience where people can exchange practical skills. Work includes a frontend implementation and migration across versions.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    repo: 'https://github.com/kozomittuyuishi-sudo/SkillBarter',
    needsReview: true,
  },
  {
    slug: 'cloud-security',
    name: 'Cloud Security Monitoring',
    eyebrow: '06 / SECURITY',
    category: 'Applications',
    status: 'Student project',
    description:
      'A student project focused on cloud security monitoring and incident-management assistance.',
    details:
      'The project explores monitoring signals and assisting incident-management workflows in a cloud security context.',
    stack: ['Cloud security', 'Monitoring', 'Incident management'],
    needsReview: true,
  },
  {
    slug: 'buildasset',
    name: 'BuildAsset / SOAProject',
    eyebrow: '07 / OPERATIONS',
    category: 'Web',
    status: 'Status to confirm',
    description:
      'A construction asset-management application spanning equipment, rentals and dispatch workflows.',
    details:
      'An application covering equipment, contractor, rental, dispatch, notification and feedback modules across a full-stack implementation.',
    stack: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Axios',
      'Recharts',
      'Spring Boot',
      'PostgreSQL',
    ],
    needsReview: true,
  },
  {
    slug: 'prgstories',
    name: 'prgstories',
    eyebrow: '08 / PUBLISHING',
    category: 'Web',
    status: 'Status to confirm',
    description:
      'A personal story-publishing website shaped around cinematic reading and custom visual design.',
    details:
      'An independent publishing space where visual design and reading experience take the lead.',
    stack: ['React', 'Vite', 'CSS'],
    needsReview: true,
  },
  {
    slug: 'jarwis',
    name: 'Jarwis',
    eyebrow: '09 / PERSONAL OS',
    category: 'AI systems',
    status: 'PROTOTYPE',
    description:
      'A context-aware, local-first personal operating assistant combining memory, conversation continuity, executive planning and local/cloud reasoning.',
    details:
      'Jarwis organizes local-first intelligence across memory, conversation, cognition, brains, directory control, target resolution and diagnostics modules in Python. Case study content pending further architectural documentation.',
    stack: ['Python', 'Memory & Cognition', 'Local & Cloud Reasoning', 'CLI'],
    repo: 'https://github.com/kozomittuyuishi-sudo/Jarwis',
    note: 'Case study overview compiled from verified repository structure; detailed write-up pending review.',
    needsReview: true,
  },
  {
    slug: 'aicte-chatbot',
    name: 'AICTE Chatbot',
    eyebrow: '10 / OFFLINE AI',
    category: 'AI systems',
    status: 'PROTOTYPE',
    description:
      'An offline AI conversational assistant built using Flask, Ollama and local language models.',
    details:
      'Designed for privacy-focused, internet-independent AI interactions through a local web interface powered by Flask and Ollama. Case study details pending full technical breakdown.',
    stack: ['Python', 'Flask', 'Ollama', 'Local LLM'],
    repo: 'https://github.com/kozomittuyuishi-sudo/AICTE-chatbot',
    note: 'Case study overview compiled from repository metadata; detailed write-up pending review.',
    needsReview: true,
  },
  {
    slug: 'fashionsense-ai',
    name: 'FashionSense AI',
    eyebrow: '11 / DESKTOP AI',
    category: 'Applications',
    status: 'PROTOTYPE',
    description:
      'An AI-native desktop fashion assistant combining computer vision, reasoning, memory and personalized styling.',
    details:
      'Built on a modular cognitive architecture with Python, Flask and CustomTkinter alongside an Electron and React desktop UI layer for wardrobe management and outfit recommendations.',
    stack: ['Python', 'Flask', 'Electron', 'React', 'CustomTkinter'],
    repo: 'https://github.com/kozomittuyuishi-sudo/FS-AI',
    note: 'Case study overview compiled from verified repository dependencies; detailed write-up pending review.',
    needsReview: true,
  },
  {
    slug: 'muze',
    name: 'Muze',
    eyebrow: '12 / MULTIMEDIA COMPILER',
    category: 'Applications',
    status: 'IN DEVELOPMENT',
    description:
      'A code-driven multimedia creation engine and compiler built around Manim.',
    details:
      'Transforms structured Muze scripts into animated visual content using a modular compiler pipeline with Manim and FFmpeg as its rendering backend. Case study details pending further documentation.',
    stack: ['Python', 'Manim', 'FFmpeg', 'Compiler Architecture'],
    repo: 'https://github.com/kozomittuyuishi-sudo/muze',
    note: 'Case study overview compiled from repository metadata and technical blueprint; detailed write-up pending review.',
    needsReview: true,
  },
  {
    slug: 'carl-chronicles',
    name: 'Carl Chronicles',
    eyebrow: '13 / NARRATIVE WEB',
    category: 'Web',
    status: 'PROTOTYPE',
    description:
      'A React-based storytelling website and narrative experience.',
    details:
      'Built with React, Vite and React Router to host personal stories and related narrative information. Note: repository package metadata shares the prgstories lineage and is flagged for consolidation review.',
    stack: ['React', 'Vite', 'React Router', 'JavaScript'],
    repo: 'https://github.com/kozomittuyuishi-sudo/Carl-Chronicles',
    note: 'Shares lineage with prgstories in repository package metadata; status and consolidation pending review.',
    needsReview: true,
  },
  {
    slug: 'big-daddy-worker',
    name: 'Big Daddy Worker',
    eyebrow: '14 / MULTI-AGENT',
    category: 'AI systems',
    status: 'PROTOTYPE',
    description:
      'A local multi-agent orchestration system with Planner, Research, Builder, Integrator and Assembly workers.',
    details:
      'Coordinates specialized worker modules (Worker1–Worker5), inter-agent communication, provider routing and shared state management in Python. Case study details pending further documentation.',
    stack: ['Python', 'Multi-Agent Orchestration', 'Provider Routing'],
    repo: 'https://github.com/kozomittuyuishi-sudo/Big_daddy_1i5',
    note: 'Case study overview compiled from verified repository modules; detailed write-up pending review.',
    needsReview: true,
  },
  {
    slug: 'jairosh',
    name: 'JaiRosh',
    eyebrow: '15 / 3D ARCHIVE',
    category: 'Web',
    status: 'PROTOTYPE',
    description:
      'A digital love archive featuring an envelope entrance, personal libraries, a book reader and a 3D Saturn orbital experience.',
    details:
      'Built with React, TypeScript, Vite, Three.js, React Three Fiber, Drei and Motion to combine interactive 3D scenes with curated reading experiences. Case study details pending further documentation.',
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Vite'],
    repo: 'https://github.com/kozomittuyuishi-sudo/JaiRosh',
    note: 'Case study overview compiled from verified repository dependencies; detailed write-up pending review.',
    needsReview: true,
  },
];
