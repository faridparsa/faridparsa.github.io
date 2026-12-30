export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  status: string;
  summary: string;
  highlights: string[];
  links: ProjectLink[];
  featured?: boolean;
}

export interface EducationItem {
  institution: string;
  location: string;
  degree: string;
  period: string;
  details: string[];
}

export interface UpdateItem {
  date: string;
  text: string;
  linkLabel?: string;
  linkHref?: string;
}

export const PROFILE = {
  name: 'Farid Parsa',
  role: 'Prospective Ph.D. Student (Fall 2027)',
  location: 'New Bedford, Massachusetts',
  email: 'farid.parsa@outlook.com',
  github: 'https://github.com/faridparsa',
  headshotPath: '/headshot.jpg',
  initials: 'FP',
  bio: [
    'I am a systems builder and researcher based in New Bedford, MA, preparing applications for Fall 2027 U.S. Ph.D. programs at the intersection of Computer Science, Information Systems, and Technology Management.',
    'My work examines how people design, govern, and verify software built with autonomous AI agents. I focus on fail-closed execution boundaries for language-model tool use, human-in-the-loop control planes, and local-first authoring architectures.',
  ],
  interests: [
    'Human-AI software engineering and developer tools',
    'Capability-based security and governance for LLM agents',
    'Local-first software architectures and compilers',
    'Design science in information systems',
    'Technology management and the economics of AI adoption',
  ],
};

export const UPDATES: UpdateItem[] = [
  {
    date: 'Dec 2026',
    text: 'Published the Sherman St preprint on fail-closed capability governance for LLM computer use on Zenodo.',
    linkLabel: 'DOI',
    linkHref: 'https://doi.org/10.5281/zenodo.25657473',
  },
  {
    date: 'Dec 2026',
    text: 'Released Oak Studio v1.0 and accompanying compiler preprint on Zenodo.',
    linkLabel: 'DOI',
    linkHref: 'https://doi.org/10.5281/zenodo.25047878',
  },
  {
    date: 'Fall 2027',
    text: 'Applying to doctoral programs in Computer Science, Information Systems, and Engineering & Applied Science.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sherman-st',
    title: 'Sherman St',
    subtitle: 'Fail-Closed Capability and TOCTOU-Safe Governance Architecture for LLM Computer Use',
    year: '2026',
    status: 'Preprint & Research Prototype',
    featured: true,
    summary:
      'A native macOS (Swift 6) security control plane that mediates Model Context Protocol (MCP) tool execution with fail-closed capability checks, one-use approval ledgers, and kernel-level attestation.',
    highlights: [
      'Verified by 767 core invariants and 440+ app-target checks across ShermanStCore, ShermanStApp, and ShermanStMCPServer.',
      'Implements descriptor-relative path resolution (openat, O_NOFOLLOW_ANY, O_RESOLVE_BENEATH) to mitigate TOCTOU race conditions.',
      'Enforces authority-owned replay deduplication (CanonicalReplayLedger), Disk Arbitration mount-generation retirement, and one-shot 0600 FIFO secret handoff from Data Protection Keychain.',
    ],
    links: [
      { label: 'Preprint (DOI)', href: 'https://doi.org/10.5281/zenodo.25657473' },
      { label: 'Project Page', href: 'https://faridparsa.github.io/shermanSt/' },
    ],
  },
  {
    id: 'oak',
    title: 'Oak Studio & The Oak Compiler',
    subtitle: 'Local-First Visual Web Authoring and Deterministic 3-Stage Static Compiler',
    year: '2026',
    status: 'v1.0 Complete & Preprint',
    featured: true,
    summary:
      'A zero-backend, local-first visual web authoring environment built around a single recursive primitive (Oak -> Page -> View -> Acorn) and a deterministic three-stage compiler in vanilla ES modules.',
    highlights: [
      'Evaluated across 5 projects in Chrome CDP and Lighthouse: 82/82 unit and integration tests passing and 162/162 real-browser E2E parity checks across 390-1920 px viewports.',
      'Achieved 100% clamped freeform parity (50/50), 51.1%-74.9% HTML size reduction, and Lighthouse scores of 100 Performance and 96 Best Practices.',
    ],
    links: [
      { label: 'Preprint (DOI)', href: 'https://doi.org/10.5281/zenodo.25047878' },
      { label: 'Code', href: 'https://github.com/faridparsa/oak' },
      { label: 'Live Demo', href: 'https://faridparsa.github.io/oak/' },
    ],
  },
  {
    id: 'remote-commander',
    title: 'RemoteCommander',
    subtitle: 'Human-in-the-Loop Governance Bridge for Browser-Hosted LLM Agents',
    year: '2026',
    status: 'Open Source',
    summary:
      'A native macOS (Swift 6 / SwiftUI) desktop bridge that lets browser-hosted LLMs invoke local shell workflows over OpenAPI 3.1 and MCP/SSE via ephemeral Cloudflare Quick Tunnels.',
    highlights: [
      'Uses Bearer-token authentication and a 3-tier risk-classification gate (Safe / Moderate / High Risk) with synchronous human approval prompts.',
      'Streams real-time stdout/stderr and writes a millisecond-level execution audit log.',
    ],
    links: [
      { label: 'Code', href: 'https://github.com/faridparsa/Mac-ChatGPT-RemoteCommander' },
    ],
  },
  {
    id: 'dcl',
    title: 'DCL (Desktop Commander Local)',
    subtitle: 'Sandboxed MCP Runtime and Keychain-Isolated Control Plane',
    year: '2026',
    status: 'Prototype',
    summary:
      'A native SwiftUI control application that isolates and supervises local MCP tool servers using macOS Keychain secret injection and private 0700/0600 runtime directories.',
    highlights: [
      'Enforces directory allowlisting, command blocklisting, file read/write line caps, MCP stdio verification, and secret-redacted JSONL audit logs.',
    ],
    links: [],
  },
  {
    id: 'bud',
    title: 'Bud (bud_core)',
    subtitle: 'Employer-Centric Multi-Agent Orchestration and Audit System',
    year: '2026',
    status: 'In Development',
    summary:
      'A local-first Python orchestration platform that separates operational agent memory from an immutable Owner-Only Execution Archive in SQLite.',
    highlights: [
      'Coordinates isolated worker services inside Podman sandboxes with 278 passing offline tests and an isometric 3D control workspace (OpenPlan3D).',
    ],
    links: [],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Sichuan University',
    location: 'Chengdu, China',
    degree: 'Master of Business Administration (MBA, taught in English) — Technology Management',
    period: '2017 – 2021',
    details: [
      'GPA: 85.3 / 100',
      'Thesis: Identifying and Prioritizing the Key Factors in Implementation of Electronic Customer Relationship Management (e-CRM) (Case Study: Tourism Agencies in Iran). Advisor: Dr. Changyi Zhao, Business School of Sichuan University.',
    ],
  },
  {
    institution: 'University of Electronic Science and Technology of China (UESTC)',
    location: 'Chengdu, China',
    degree: 'Graduate Program in Computer Science (Year 1 Coursework Completed)',
    period: '2016 – 2017',
    details: [
      'Completed first-year graduate Computer Science coursework prior to transitioning to Technology Management and interdisciplinary study.',
    ],
  },
  {
    institution: 'Shahid Bahonar University of Kerman',
    location: 'Kerman, Iran',
    degree: 'Bachelor of Business Administration (BBA)',
    period: '2006 – 2011',
    details: [],
  },
];

export const SKILLS = [
  {
    group: 'Languages & Frameworks',
    items: 'Swift 6 (SwiftUI / AppKit), Python, JavaScript (ES Modules), TypeScript, SQL, HTML5 / CSS3',
  },
  {
    group: 'Protocols & Security',
    items: 'Model Context Protocol (MCP), OpenAPI 3.1, REST / SSE, macOS Data Protection Keychain, POSIX Descriptor Sandboxing, Sigstore Verification',
  },
  {
    group: 'Research & Management',
    items: 'Human-in-the-Loop AI Governance, Capability-Based Security, Compiler IR Design, Design Science in IS, Technology Management',
  },
  {
    group: 'Languages',
    items: 'English, Persian (Native)',
  },
];
