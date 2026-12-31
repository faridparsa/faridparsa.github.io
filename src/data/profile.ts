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

export interface UpdateItem {
  date: string;
  text: string;
  linkLabel?: string;
  linkHref?: string;
}

export const PROFILE = {
  name: 'Farid Parsa',
  role: 'Systems Researcher & Builder',
  location: 'New Bedford, Massachusetts',
  email: 'farid.parsa@outlook.com',
  github: 'https://github.com/faridparsa',
  headshotPath: '/headshot.jpg',
  initials: 'FP',
  bio: [
    'I am a systems researcher and builder based in New Bedford, MA, working at the intersection of Computer Science, Information Systems, and Technology Management.',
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
    text: 'Published the Sherman St preprint on fail-closed capability governance for desktop AI agents on Zenodo.',
    linkLabel: 'DOI',
    linkHref: 'https://doi.org/10.5281/zenodo.25657473',
  },
  {
    date: 'Dec 2026',
    text: 'Released Oak Studio v1.0 and accompanying compiler preprint on Zenodo.',
    linkLabel: 'DOI',
    linkHref: 'https://doi.org/10.5281/zenodo.25047878',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sherman-st',
    title: 'Sherman St',
    subtitle: 'A Linearizable, Descriptor-Pinned Local Authorization Control Plane for Desktop AI Agents',
    year: '2026',
    status: 'v1.4.1 · Preprint & Open Source',
    featured: true,
    summary:
      'A native macOS (Swift 6) control plane with zero third-party runtime dependencies (262 Swift files, 159,758 LOC) connecting AI clients to a Mac, an off-screen Virtual Display, isolated macOS/ARM64 Linux VMs, and remote SSH hosts across 62 governed MCP tools.',
    highlights: [
      'Converges all three MCP transports on a single linearizable CanonicalCommitAuthority and per-(Connection x Target) firewall (ScopedProfileStore), with openat/O_NOFOLLOW path pinning, SHA-256 edit verification, one-use approval ledgers, and permanent deletion disabled in v1.x.',
      'Measured Apple Silicon p50 latency: 0.0593 ms for CanonicalCommitAuthority, 0.2197 ms for local MCP file.read, and 16.4823 ms for CGWindowList anti-self-approval hit-testing.',
      'Verified by 2,464 automated invariants in the v1.0 baseline (57 suites) plus 34 core invariant suites, 180 Agent VM/PiP invariants, 108 local MCP end-to-end checks, 31 GUI policy checks, and 21 Linux guest agent self-tests in v1.4.1.',
    ],
    links: [
      { label: 'Preprint (DOI)', href: 'https://doi.org/10.5281/zenodo.25657473' },
      { label: 'Code', href: 'https://github.com/faridparsa/shermanSt' },
      { label: 'Project Page', href: 'https://faridparsa.github.io/shermanSt/' },
    ],
  },
  {
    id: 'oak',
    title: 'Oak Studio & The Oak Compiler',
    subtitle: 'Recursive Nested Canvas and Deterministic Multi-Viewport Compiler for Local-First Web Authoring',
    year: '2026',
    status: 'v1.0 · Preprint & Open Source',
    featured: true,
    summary:
      'A zero-backend, local-first visual web authoring environment and three-stage static site compiler (reconciler.js -> typed OakIR -> @layer CSS and semantic HTML5) built in vanilla ES modules with IndexedDB persistence around one recursive primitive (Oak -> Page -> View -> Acorn).',
    highlights: [
      'A shared compiler pipeline drives both the in-studio preview iframe and static .zip export, hoisting --oak-* design tokens and deduplicating shared .oak-* classes across four responsive viewports.',
      'Evaluated across 5 projects in Chrome CDP and Lighthouse: 82/82 unit and integration tests passing, 162/162 real-browser E2E parity checks (390-1920 px), and 100% clamped freeform parity (50/50 within 1 px).',
      'Reduced HTML size by 51.11%-74.88% across four multi-page sites while achieving Lighthouse scores of 100 Performance and 96 Best Practices.',
    ],
    links: [
      { label: 'Preprint (DOI)', href: 'https://doi.org/10.5281/zenodo.25047878' },
      { label: 'Code', href: 'https://github.com/faridparsa/oak' },
      { label: 'Live Demo', href: 'https://faridparsa.github.io/oak/' },
    ],
  },
  {
    id: 'dcl',
    title: 'DCL — Desktop Commander Tunnel',
    subtitle: 'Keychain-Isolated macOS Control App for Supervising Local MCP Tunnel Processes',
    year: '2026',
    status: 'v1.0.0 · Open Source',
    summary:
      'A native SwiftUI macOS control app (DCL.app) that installs and verifies Desktop Commander, stores the runtime API key exclusively in macOS Keychain, generates an isolated tunnel-client profile, and supervises the local tunnel process.',
    highlights: [
      'Injects the runtime API key solely into the tunnel-client child process environment (env:CONTROL_PLANE_API_KEY) without writing secrets to YAML, preferences, CLI arguments, or logs.',
      'Isolates Desktop Commander inside a private 0700 runtime HOME (with 0600 tunnel profile and JSONL command history) enforcing non-empty directory allowlists, blocked commands, file line limits, MCP stdio verification (verify-mcp.mjs), and secret-redacted command history.',
    ],
    links: [
      { label: 'Code', href: 'https://github.com/faridparsa/dcl' },
    ],
  },
  {
    id: 'desktop-assistant',
    title: 'Desktop Assistant',
    subtitle: 'On-Device Screen-Aware Writing Assistant Using ScreenCaptureKit, Vision OCR, and Apple Foundation Models',
    year: '2026',
    status: 'Local Prototype',
    summary:
      'A 100% local Apple Silicon macOS assistant that monitors a user-selected screen region, extracts changed text via Vision OCR, classifies it on-device with Apple Foundation Models (@Generable structured output), and shows concise answers in a non-activating floating NSPanel without stealing keyboard focus.',
    highlights: [
      'Scopes ScreenCaptureKit (SCStreamConfiguration.sourceRect) to the selected region at 1-2 FPS with downscaled frame diffing and typing debounce so unchanged text is never re-sent to the model.',
      'Isolates untrusted OCR text strictly inside the user prompt behind a swappable TextAnalyzer protocol (AppleFMAnalyzer in v1, designed to support MLX or Ollama) with a callback hook for SQLite FTS5 search.',
    ],
    links: [],
  },
  {
    id: 'bud',
    title: 'Bud',
    subtitle: 'Persistent Digital Worker with Isolated Compute, Long-Term Memory, and Human Oversight',
    year: '2026',
    status: 'In Development',
    summary:
      'A persistent, model-agnostic digital worker designed to operate its own dedicated computer environment (Linux VM with browser, filesystem, and desktop applications), retain episodic, procedural, and operational memory across sessions, and coordinate additional AI agents while keeping the human as owner and supervisor.',
    highlights: [
      'Decouples the assistant identity, operational memory, and an immutable Owner-Only Execution Archive (SQLite) from any single AI model or chat provider so continuity survives restarts and model upgrades.',
      'Explores employer-centric multi-worker orchestration inside Podman sandboxes with explicit approval boundaries, rollback safeguards, and a spatial control workspace (OpenPlan3D).',
    ],
    links: [],
  },
  {
    id: 'remote-commander',
    title: 'RemoteCommander',
    subtitle: 'Human-in-the-Loop Governance Bridge for Browser-Hosted LLM Agents',
    year: '2026',
    status: 'Open Source',
    summary:
      'A native macOS (Swift 6 / SwiftUI) desktop bridge enabling browser-hosted LLMs to invoke local shell workflows over OpenAPI 3.1 and MCP/SSE via ephemeral Cloudflare Quick Tunnels.',
    highlights: [
      'Enforces Bearer-token authentication and a 3-tier risk-classification gate (Safe / Moderate / High Risk) with synchronous human approval prompts.',
      'Streams real-time stdout/stderr and writes a millisecond-level execution audit log.',
    ],
    links: [
      { label: 'Code', href: 'https://github.com/faridparsa/Mac-ChatGPT-RemoteCommander' },
    ],
  },
];
