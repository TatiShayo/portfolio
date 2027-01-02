// ── Static Content Data ──

import { cache } from 'react';

export type ProjectStatus = 'live' | 'completed' | 'archived' | 'in-progress';
export type ProjectCategory = 'research' | 'networking' | 'support' | 'data' | 'web' | 'systems' | 'ai';

export interface ProjectTimelineStep {
  label: string;
  detail: string;
}

export interface ProjectOutcome {
  metric: string;
  detail: string;
}

export interface FurtherReading {
  title: string;
  source: string;
  url: string;
}

export interface Project {
  slug: string;                  // URL-safe identifier for /projects/[slug]
  title: string;
  tagline: string;               // 1-sentence elevator pitch
  description: string;           // card-length blurb
  longDescription: string;       // intro paragraph for detail page
  category: ProjectCategory;
  tags: string[];
  stack: string[];               // tools / technologies used
  role: string;                  // what you did
  duration: string;              // e.g. "3 months", "ongoing"
  status: ProjectStatus;
  featured?: boolean;
  problem: string;               // what needed solving
  approach: ProjectTimelineStep[]; // ordered steps you took
  outcomes: ProjectOutcome[];    // measurable / observable results
  lessons: string[];             // bullet learnings
  /** ISO date this case study was first published. Required for Article JSON-LD. */
  datePublished: string;
  /** ISO date of the last substantive revision. */
  dateModified: string;
  /** Vetted external links, rendered at the foot of the case study. */
  furtherReading?: FurtherReading[];
  image?: string;
  link?: string;
  github?: string;
}

export interface Experience {
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface Skill {
  name: string;
  level: number; // 0-100
  category: 'technical' | 'soft' | 'writing';
}

export interface Education {
  institution: string;
  course: string;
  period: string;
  details?: string;
}

// ── Bio ──
export const bio = {
  name: 'Tati Baraka Shayo',
  tagline: 'Web Designer · Cybersecurity · AI & Agent Automation',
  location: 'Kasarani, Nairobi, Kenya',
  email: 'tatibaraka@gmail.com',
  phone: '+254 110 018 700',
  phoneE164: '+254110018700', // tel: link target — E.164 format
  cvUrl: '/TATI%20BARAKA%20SHAYO%20CV.pdf',
  // Keep in sync with the real file in public/ (294,039 bytes ≈ 287 KB).
  cvLabel: 'PDF · 287 KB',
  summary: `Web designer, systems & full-stack software engineer, cybersecurity practitioner, and AI agent automation builder based in Nairobi. I design and ship fast, hardened web platforms and autonomous AI workflows across TypeScript/Next.js, Python, Rust, and Go.`,
  longBio: [
    "I'm a web designer, software engineer, cybersecurity practitioner, and AI agent automation specialist based in Nairobi, Kenya. My work spans luxury client websites, OWASP-hardened infrastructure, autonomous multi-agent AI pipelines in Python, and low-level systems in Rust and Go.",
    "Alongside shipping live client work like saxophonekenya.com and multi-language engineering projects including ChamaVault, AgentScope, VectorDB, and ContractGuard, my background covers frontline IT support at Thika Water and Sewerage Company, Cisco CCNA networking, and years of independent technical research.",
    "I build for speed, security, and real business outcomes: whether that's a conversion-focused brand website with zero layout shift, a strict CSP and automated test pipeline, or an AI workflow that saves hours every week.",
  ].join('\n\n'),
};

// ── Skills ──
export const skills: Skill[] = [
  { name: 'Web Design & UI/UX Engineering', level: 94, category: 'technical' },
  { name: 'AI & Agent Automation', level: 92, category: 'technical' },
  { name: 'Cybersecurity & OWASP Hardening', level: 88, category: 'technical' },
  { name: 'TypeScript, React & Next.js', level: 92, category: 'technical' },
  { name: 'Python & AI / Data Pipelines', level: 90, category: 'technical' },
  { name: 'Rust & Systems Programming', level: 86, category: 'technical' },
  { name: 'Go & Distributed Infrastructure', level: 85, category: 'technical' },
  { name: 'Network Administration & CCNA', level: 85, category: 'technical' },
  { name: 'IT Support & Troubleshooting', level: 92, category: 'technical' },
  { name: 'Technical Documentation', level: 88, category: 'technical' },
  { name: 'Research & Technical Writing', level: 95, category: 'writing' },
  { name: 'Source Verification & Analysis', level: 95, category: 'writing' },
  { name: 'Deadline Management', level: 90, category: 'soft' },
  { name: 'Communication & Collaboration', level: 88, category: 'soft' },
  { name: 'Problem-Solving & Research', level: 92, category: 'soft' },
  { name: 'Client Communication', level: 85, category: 'soft' },
];

// ── Experience ──
export const experience: Experience[] = [
  {
    role: 'Independent Researcher & Technical Writer',
    company: 'Freelance',
    location: 'Nairobi, Kenya',
    period: '2021 – Present',
    highlights: [
      'Conduct in-depth research on diverse topics across multiple disciplines',
      'Produce high-quality, well-sourced technical and analytical content',
      'Manage multiple projects simultaneously while meeting tight deadlines',
      'Collaborate with clients to understand requirements and incorporate feedback',
      'Deliver thoroughly researched content through iterative revisions',
    ],
  },
  {
    role: 'Document Archive Technician',
    company: 'Oxygène Marketing Communications Ltd.',
    location: 'Nairobi, Kenya',
    period: 'May 2023 – Jul 2023',
    highlights: [
      'Systematically organized and categorized over 10,000 digital files',
      'Improved retrieval efficiency and supported data management protocols',
      'Collaborated with the team to meet scanning targets and deadlines',
      'Ensured strict confidentiality and security of sensitive corporate information',
    ],
  },
    {
    role: 'Warehouse Assistant',
    company: 'NEOLIFE International / GNLD',
    location: 'Mombasa, Kenya',
    period: 'Apr 2020 – Aug 2020',
    highlights: [
      'Handled incoming goods by checking and storing them daily',
      'Printed delivery barcodes, notes, and labels for shipment preparation',
      'Packaged and labelled products before distribution',
      'Organized and rearranged stock to maintain orderly inventory',
      'Maintained a clean and safe workspace environment',
    ],
  },
  {
    role: 'IT Support Intern',
    company: 'Thika Water and Sewerage Company (TWASCO)',
    location: 'Thika, Kenya',
    period: 'May 2022 – Aug 2022',
    highlights: [
      'Provided frontline technical support, resolving hardware, software, and network issues',
      'Executed daily data backup and recovery procedures',
      'Assisted in enforcing IT security policies and measures',
      'Installed and upgraded hardware and software across the organization',
      'Conducted user training sessions on new software and IT tools',
    ],
  },
];

// ── Education ──
export const education: Education[] = [
  {
    institution: 'KCA University (KCAU)',
    course: 'Bachelor of Science in Information Technology (BIT)',
    period: '2023 – 2027',
  },
  {
    institution: 'Jomo Kenyatta University of Agriculture and Technology',
    course: "Bachelor of Science in Information Technology",
    period: '2021 – Present',
    details: 'Expected graduation upon completion of final internship requirement',
  },
  {
    institution: 'Cisco Networking Academy',
    course: 'Cisco Networking (I, II, III)',
    period: '2023',
  },
  {
    institution: 'Jomo Kenyatta University of Agriculture and Technology',
    course: 'Diploma in Information Technology',
    period: '2021 – 2023',
  },
  {
    institution: 'Upper Hill School',
    course: 'Secondary Education',
    period: '2016 – 2019',
    details: 'Drama Club, Music Club, World Youth Alliance certificates',
  },
];

// ── Projects ──
// Rich case-study data — each project has its own /projects/[slug] page.
// Omit `link`/`github` when not yet public; the UI hides those buttons.
const CURRENT_YEAR = new Date().getFullYear();
const durationSince = (startYear: number) =>
  CURRENT_YEAR > startYear ? `${startYear} – ${CURRENT_YEAR}` : String(startYear);

export const projects: Project[] = [
  {
    slug: 'saxophone-kenya',
    title: 'Frederic Sax Ke (saxophonekenya.com)',
    tagline: 'Collaborative editorial web design, live Google Calendar booking engine, and OWASP-hardened static architecture built in partnership with Frederic Sax Ke.',
    description:
      'Client website built in partnership with Frederic Sax Ke using zero-framework HTML5/CSS3/ES Modules, real-time Google Calendar ICS sync, vanilla motion effects, strict CSP headers, and 106 automated CI checks.',
    longDescription:
      'Built in partnership with Frederic Sax Ke to support luxury wedding and corporate gala bookings across Kenya and East Africa without recurring CMS fees or slow mobile load times. Collaborating on creative direction, media curation, and booking flow, we shipped a custom Obsidian Black & Sandstone Camel editorial platform with a live serverless Google Calendar sync API, direct WhatsApp booking dispatch, strict OWASP security headers, and WCAG 2.2 AA accessibility.',
    category: 'web',
    tags: ['Web Design', 'Cybersecurity', 'SEO & AI', 'Live Client'],
    stack: ['HTML5', 'CSS3', 'ES Modules', 'Vercel Functions', 'Playwright', 'axe-core', 'Python CI'],
    role: 'Web design, security & automation partner (collaboration)',
    duration: durationSince(2026),
    status: 'live',
    featured: true,
    link: 'https://saxophonekenya.com',
    datePublished: '2026-12-30',
    dateModified: '2027-01-02',
    problem:
      'High-end live performers often rely on Instagram DMs alone, losing corporate and destination wedding leads due to unclear availability, slow mobile media, and poor Google/AI search visibility.',
    approach: [
      { label: 'Editorial design & motion', detail: 'Co-designed a dark-luxury visual system with portrait-optimized hero video, vanilla motion effects (SpotlightCard, GlareHover, ShinyText, BlurText, Magnet), and full prefers-reduced-motion compliance.' },
      { label: 'Live calendar sync', detail: 'Implemented a hardened Vercel Serverless Function (/api/calendar) that parses private Google Calendar ICS feeds with RRULE expansion and blocks already-booked dates across both the home calendar and rate-card booking modal.' },
      { label: 'Cybersecurity & privacy', detail: 'Configured strict CSP, HSTS, COOP/CORP, zero innerHTML sinks, zero inline scripts/styles, RFC 9116 security.txt, and consent-gated GA4 analytics.' },
      { label: 'Automated quality gate', detail: 'Added 106 Python HTML/security tests, 6 Node calendar tests, and Playwright + axe-core WCAG 2.2 AA audits across 8 viewports.' },
    ],
    outcomes: [
      { metric: '1.68s Mobile LCP', detail: 'Sub-2s Largest Contentful Paint and 0.004 CLS on 390px mobile with WebP/H.264 media.' },
      { metric: '106 / 106 CI Checks', detail: 'Zero axe-core accessibility violations, zero CSP errors, and automated pre-deploy validation.' },
      { metric: 'Live Calendar Sync', detail: 'Zero-code availability updates straight from Google Calendar into the booking engine.' },
    ],
    lessons: [
      'Vanilla ES Modules and careful media compression beat heavy frameworks on mobile LCP and long-term maintenance.',
      'Automated security and accessibility gates catch regressions before they ever reach a client production URL.',
      'Pairing human-focused editorial copy with clean JSON-LD and llms.txt makes a client site discoverable in both Google and AI search.',
    ],
  },
  {
    slug: 'chamavault',
    title: 'ChamaVault',
    tagline: 'Double-entry fintech platform for Kenyan investment groups built with Next.js and a Rust ledger engine.',
    description:
      'Full-stack financial management platform for Kenyan Chamas (investment groups) combining a Next.js + Supabase web app with a high-integrity Rust double-entry ledger and M-Pesa reconciliation workflow.',
    longDescription:
      'ChamaVault brings institutional-grade accounting to community investment groups across Kenya. Spreadsheets and WhatsApp messages break down once a Chama handles recurring contributions, member loans, penalties, and dividends. ChamaVault pairs a responsive Next.js App Router frontend and Supabase PostgreSQL backend with a deterministic Rust ledger core that enforces double-entry invariants on every transaction.',
    category: 'web',
    tags: ['Fintech', 'Full-Stack', 'Rust', 'Next.js'],
    stack: ['Next.js', 'TypeScript', 'Rust', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    role: 'Lead full-stack & systems engineer',
    duration: '2025 – Present',
    status: 'live',
    featured: true,
    datePublished: '2026-02-10',
    dateModified: '2026-06-01',
    problem:
      'Kenyan investment groups (Chamas) manage millions of shillings in pooled savings and member loans using fragile spreadsheets, leading to reconciliation disputes, opaque balances, and manual M-Pesa tracking.',
    approach: [
      { label: 'Domain modeling', detail: 'Modeled contributions, loan schedules, interest accruals, and member equity as immutable double-entry journal postings.' },
      { label: 'Rust ledger engine', detail: 'Built a strongly-typed Rust accounting core using fixed-point decimal arithmetic to guarantee zero floating-point drift and balanced debits/credits.' },
      { label: 'Web application', detail: 'Shipped a Next.js + TypeScript dashboard with role-based access (treasurer, chair, member), audit trails, and real-time balance views.' },
      { label: 'Reconciliation', detail: 'Designed M-Pesa statement import and automated matching workflows to flag unmatched transfers immediately.' },
    ],
    outcomes: [
      { metric: 'Zero ledger drift', detail: 'Every mutation passes through balanced double-entry assertions in Rust before committing.' },
      { metric: 'Multi-role governance', detail: 'Treasurers, chairs, and members share a single transparent source of truth with full audit history.' },
      { metric: 'Production-ready stack', detail: 'Type-safe end-to-end architecture with automated validation and row-level security.' },
    ],
    lessons: [
      'Never use floating-point numbers for money — integer minor units or fixed-point decimals eliminate entire classes of bugs.',
      'Auditability is a feature, not an afterthought: append-only journals make disputes trivial to resolve.',
      'Separating the financial core from the web UI keeps business invariants easy to test in isolation.',
    ],
  },
  {
    slug: 'vectordb',
    title: 'VectorDB',
    tagline: 'Embedded high-performance vector database in Go with HNSW indexing and WAL durability.',
    description:
      'From-scratch vector search engine written in Go supporting HNSW approximate nearest-neighbor search, cosine/L2/dot-product metrics, metadata filtering, and write-ahead log crash recovery.',
    longDescription:
      'VectorDB is a lightweight, embeddable vector database engineered in Go for low-latency semantic search and RAG workloads without the operational overhead of a distributed cluster. It implements a Hierarchical Navigable Small World (HNSW) graph index, concurrent reader/writer synchronization, and a binary write-ahead log (WAL) for durable persistence across restarts.',
    category: 'systems',
    tags: ['Go', 'Databases', 'HNSW', 'Systems'],
    stack: ['Go', 'HNSW', 'WAL', 'HTTP/gRPC', 'Benchmarking'],
    role: 'Systems engineer',
    duration: '2025',
    status: 'completed',
    featured: true,
    datePublished: '2026-01-15',
    dateModified: '2026-05-20',
    problem:
      'Many AI applications need fast semantic similarity search over tens to hundreds of thousands of embeddings but don\'t want the memory footprint or ops complexity of running a full external vector cluster.',
    approach: [
      { label: 'Core distance kernels', detail: 'Implemented cosine similarity, Euclidean (L2), and inner-product metrics with allocation-free Go loops.' },
      { label: 'HNSW index', detail: 'Built multi-layer navigable small-world graphs with configurable M and efConstruction parameters for tunable recall vs. latency.' },
      { label: 'Durability', detail: 'Added an append-only Write-Ahead Log (WAL) and snapshot compaction so inserts survive unexpected process termination.' },
      { label: 'Concurrency & benchmarks', detail: 'Protected graph traversal with fine-grained RW locks and validated recall@10 and p99 latency under concurrent load.' },
    ],
    outcomes: [
      { metric: 'Sub-millisecond search', detail: 'Low-millisecond p99 nearest-neighbor queries over high-dimensional float32 embeddings.' },
      { metric: 'Crash-safe persistence', detail: 'Deterministic WAL replay restores exact index state after hard restarts.' },
      { metric: 'Zero external deps', detail: 'Single Go binary deployable as an embedded library or standalone HTTP service.' },
    ],
    lessons: [
      'Memory layout and avoiding per-query slice allocations matter more than micro-optimizing math.',
      'Benchmarking recall alongside latency prevents accidentally trading accuracy for speed.',
      'A simple, well-tested WAL beats a complex storage engine you can\'t reason about during recovery.',
    ],
  },
  {
    slug: 'minibroker',
    title: 'MiniBroker',
    tagline: 'Fault-tolerant distributed message broker in Rust with partitioned commit logs.',
    description:
      'Lightweight Kafka-inspired message broker written in Rust featuring partitioned append-only commit logs, consumer group offset tracking, and async Tokio TCP transport.',
    longDescription:
      'MiniBroker is a systems-programming deep dive into event-streaming infrastructure. Built in Rust on top of Tokio, it implements topic partitions backed by segmented append-only disk logs, a custom length-prefixed binary wire protocol, and consumer group offset commits so downstream workers can resume cleanly after failures.',
    category: 'systems',
    tags: ['Rust', 'Distributed Systems', 'Messaging', 'Tokio'],
    stack: ['Rust', 'Tokio', 'TCP Binary Protocol', 'Append-Only Logs'],
    role: 'Systems engineer',
    duration: '2025',
    status: 'completed',
    featured: true,
    datePublished: '2026-01-28',
    dateModified: '2026-05-22',
    problem:
      'Understanding backpressure, log segmentation, and at-least-once delivery semantics requires building the storage and wire layers directly rather than treating message queues as black boxes.',
    approach: [
      { label: 'Segmented log storage', detail: 'Engineered append-only segment files with sparse offset indexes for O(log N) seeks and clean log retention.' },
      { label: 'Wire protocol', detail: 'Designed a compact binary framing protocol for Produce, Fetch, and CommitOffset requests over persistent TCP connections.' },
      { label: 'Async runtime', detail: 'Used Tokio tasks and bounded channels to isolate slow consumers and enforce backpressure without memory spikes.' },
      { label: 'Fault testing', detail: 'Verified offset recovery and message ordering across abrupt client disconnects and broker restarts.' },
    ],
    outcomes: [
      { metric: 'At-least-once delivery', detail: 'Durable offset commits ensure consumers resume from exact checkpoints after restarts.' },
      { metric: 'Bounded memory', detail: 'Segmented disk logs and backpressure channels keep RAM usage flat under bursty producer load.' },
      { metric: 'Zero-UB Rust', detail: 'Safe, idiomatic async Rust with comprehensive integration tests for protocol framing and log recovery.' },
    ],
    lessons: [
      'Bounded queues are mandatory — unbounded channels just turn slow consumers into OOM crashes.',
      'Sparse indexes over append-only segments give you fast seeks with minimal memory overhead.',
      'Framing protocols should version every header from day one.',
    ],
  },
  {
    slug: 'contractguard',
    title: 'ContractGuard',
    tagline: 'Python AI legal-document analyzer for clause extraction, risk scoring, and playbook compliance.',
    description:
      'Automated contract review pipeline in Python that parses PDF/DOCX agreements, extracts key obligations and liabilities, and flags deviations against customizable legal playbooks.',
    longDescription:
      'ContractGuard helps teams review vendor agreements, NDAs, and service contracts in minutes instead of hours. Built in Python with structured LLM extraction and deterministic rule checks, it parses raw documents into clause trees, scores risk across indemnity, termination, and IP ownership provisions, and outputs redline-ready summaries with exact page and paragraph citations.',
    category: 'ai',
    tags: ['Python', 'AI / LLM', 'LegalTech', 'NLP'],
    stack: ['Python', 'FastAPI', 'Pydantic', 'PyMuPDF', 'Structured LLM Extraction'],
    role: 'AI & backend engineer',
    duration: '2025 – 2026',
    status: 'live',
    featured: true,
    datePublished: '2026-02-18',
    dateModified: '2026-06-01',
    problem:
      'Founders and small operations teams routinely sign vendor contracts without catching one-sided auto-renewals, uncapped liability, or IP assignment traps because legal review is slow and expensive.',
    approach: [
      { label: 'Document ingestion', detail: 'Built a deterministic PDF/DOCX parser that preserves section hierarchy, page numbers, and clause boundaries.' },
      { label: 'Structured extraction', detail: 'Used Pydantic-validated extraction schemas so every risk finding is grounded in an exact verbatim quote and citation.' },
      { label: 'Playbook engine', detail: 'Separated company policy rules (e.g., max liability cap, notice period) from prompts so teams can customize thresholds.' },
      { label: 'Evaluation harness', detail: 'Tested against a curated corpus of annotated contracts to measure precision/recall on high-severity clauses.' },
    ],
    outcomes: [
      { metric: 'Cited findings only', detail: 'Every flagged risk links back to its exact verbatim clause to eliminate hallucinated legal advice.' },
      { metric: 'Minutes vs. hours', detail: 'Cuts first-pass contract triage time dramatically while surfacing standard playbook deviations.' },
      { metric: 'Configurable rules', detail: 'JSON/YAML playbooks let non-engineers tune risk thresholds per contract type.' },
    ],
    lessons: [
      'In legal and compliance AI, grounding every claim in a verbatim source span is non-negotiable.',
      'Chunking by legal section structure beats fixed token windows every time.',
      'Deterministic post-validation catches malformed outputs before they ever reach the user.',
    ],
  },
  {
    slug: 'chainproof',
    title: 'ChainProof',
    tagline: 'Tamper-evident cryptographic audit log and Merkle-tree verification engine in Rust.',
    description:
      'Rust library and CLI for building append-only cryptographic audit trails using SHA-256 Merkle trees, inclusion proofs, and offline consistency verification.',
    longDescription:
      'ChainProof provides verifiable integrity for sensitive logs, compliance records, and document archives. Written in Rust, it hashes incoming events into a binary Merkle tree, emits compact inclusion and consistency proofs, and enables any third party to verify offline that a record existed at a given checkpoint and that no historical entry was altered.',
    category: 'systems',
    tags: ['Rust', 'Cryptography', 'Merkle Trees', 'Security'],
    stack: ['Rust', 'SHA-256', 'Merkle Trees', 'Clap CLI', 'Serde'],
    role: 'Systems & security engineer',
    duration: '2025',
    status: 'completed',
    featured: false,
    datePublished: '2026-01-20',
    dateModified: '2026-05-15',
    problem:
      'Traditional database audit tables can be silently edited by anyone with root DB access; regulated workflows need cryptographic proof that historical records have not been tampered with.',
    approach: [
      { label: 'Merkle core', detail: 'Implemented domain-separated leaf and internal node hashing (RFC 6962 style) to prevent second-preimage attacks.' },
      { label: 'Proof generation', detail: 'Built O(log N) inclusion proof and consistency proof generators with compact JSON/binary serialization.' },
      { label: 'CLI & verification', detail: 'Shipped a standalone CLI for appending records, exporting root checkpoints, and verifying proofs offline.' },
    ],
    outcomes: [
      { metric: 'O(log N) proofs', detail: 'Compact cryptographic proofs verify any single record against a root hash in milliseconds.' },
      { metric: 'Tamper-evident', detail: 'Any single-bit mutation in historical data immediately invalidates the root checkpoint.' },
    ],
    lessons: [
      'Domain separation between leaf and internal hashes is essential for real Merkle-tree security.',
      'Property-based testing catches edge cases in odd-sized trees far faster than hand-written unit tests.',
    ],
  },
  {
    slug: 'privaforge',
    title: 'PrivaForge',
    tagline: 'Privacy-preserving PII redaction and synthetic dataset generator in Python.',
    description:
      'Python pipeline that detects, redacts, and replaces sensitive PII in text and tabular datasets with realistic synthetic equivalents for safe LLM fine-tuning and analytics.',
    longDescription:
      'PrivaForge bridges the gap between strict data privacy and practical machine learning. It combines regex, NER, and contextual entity recognition to identify names, national IDs, phone numbers, emails, and financial identifiers, then replaces them with consistent, realistic synthetic entities so downstream analytics and LLM pipelines remain accurate without exposing real customer data.',
    category: 'ai',
    tags: ['Python', 'Privacy', 'Data Engineering', 'NLP'],
    stack: ['Python', 'spaCy / NER', 'Pydantic', 'Pandas', 'CLI'],
    role: 'Data & privacy engineer',
    duration: '2025',
    status: 'completed',
    featured: false,
    datePublished: '2026-02-02',
    dateModified: '2026-05-18',
    problem:
      'Engineering teams want to test models and analytics on real-world operational data, but raw exports contain customer PII that cannot legally or safely be sent to external LLM APIs.',
    approach: [
      { label: 'Hybrid detection', detail: 'Combined deterministic pattern matchers (Kenyan phone/ID formats, emails, IBANs) with NER models for unstructured names and addresses.' },
      { label: 'Consistent pseudonymization', detail: 'Used deterministic entity mapping within each document/session so co-references stay coherent after redaction.' },
      { label: 'Audit reports', detail: 'Generated per-run redaction manifests detailing entity counts, confidence scores, and residual risk checks.' },
    ],
    outcomes: [
      { metric: 'Consistent replacements', detail: 'Preserves relational integrity and readability while stripping real personal identifiers.' },
      { metric: 'Auditable runs', detail: 'Produces structured compliance reports for every sanitized dataset.' },
    ],
    lessons: [
      'Naive [REDACTED] tokens break downstream NLP structure; realistic synthetic replacements preserve utility.',
      'Regional formats (like East African phone numbers and ID patterns) are routinely missed by off-the-shelf US-centric detectors.',
    ],
  },
  {
    slug: 'billflow',
    title: 'BillFlow',
    tagline: 'Automated invoicing, recurring billing, and payment-tracking SaaS in Next.js.',
    description:
      'Clean invoicing and billing platform for freelancers and small agencies featuring automated recurring schedules, client portals, PDF invoice generation, and payment status tracking.',
    longDescription:
      'BillFlow streamlines the quote-to-cash cycle for independent consultants and small studios. Built with Next.js, TypeScript, and PostgreSQL, it automates recurring invoices, tracks overdue receivables with aging buckets, generates crisp print-ready PDF invoices, and integrates cleanly with modern payment workflows.',
    category: 'web',
    tags: ['Next.js', 'TypeScript', 'SaaS', 'Billing'],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'Stripe / M-Pesa'],
    role: 'Full-stack engineer',
    duration: '2025',
    status: 'completed',
    featured: false,
    datePublished: '2026-01-10',
    dateModified: '2026-05-10',
    problem:
      'Freelancers and small teams waste hours chasing late invoices, manually regenerating recurring PDFs, and losing track of partial payments across spreadsheets.',
    approach: [
      { label: 'Invoice lifecycle', detail: 'Modeled draft, sent, partially-paid, paid, and overdue states with strict server-side transition guards.' },
      { label: 'Automated reminders', detail: 'Built scheduled follow-up triggers and aging summaries so overdue accounts surface automatically.' },
      { label: 'Client experience', detail: 'Designed a zero-login shareable invoice view with one-click PDF download and clear payment instructions.' },
    ],
    outcomes: [
      { metric: 'End-to-end lifecycle', detail: 'Covers client management, line-item tax calculation, PDF export, and payment reconciliation.' },
      { metric: 'Clean UX', detail: 'Fast, keyboard-friendly billing dashboard with zero spreadsheet friction.' },
    ],
    lessons: [
      'State machines for financial documents prevent illegal transitions like editing an already-paid invoice.',
      'Making the client-facing invoice effortless to read and pay reduces late payments more than aggressive reminders.',
    ],
  },
  {
    slug: 'agentscope',
    title: 'AgentScope',
    tagline: 'Observability, trace inspection, and regression evaluation toolkit for multi-agent LLM workflows.',
    description:
      'Lightweight developer toolkit for capturing structured agent execution traces, attributing token costs per tool call, and running automated regression evals on prompt or model changes.',
    longDescription:
      'AgentScope makes multi-step AI agent pipelines debuggable. When an agent loops, calls the wrong tool, or burns through a token budget, raw console logs aren\'t enough. AgentScope instruments tool calls and LLM turns into a clean trace tree, breaks down latency and token spend per step, and lets developers replay golden test cases to catch regressions before deploying.',
    category: 'ai',
    tags: ['AI Agents', 'Observability', 'TypeScript', 'Python'],
    stack: ['TypeScript', 'Python', 'Next.js', 'SQLite', 'OpenTelemetry'],
    role: 'Creator & lead engineer',
    duration: '2026',
    status: 'in-progress',
    featured: false,
    datePublished: '2026-03-01',
    dateModified: '2026-06-01',
    problem:
      'Multi-agent systems fail silently — a subtle prompt edit can double token cost or break a downstream tool call without throwing an exception.',
    approach: [
      { label: 'Trace instrumentation', detail: 'Captured parent/child spans for every LLM call, tool invocation, and retry with token counts and wall-clock latency.' },
      { label: 'Cost attribution', detail: 'Aggregated spend by agent role, model, and tool so runaway loops are visible immediately.' },
      { label: 'Regression evals', detail: 'Built a lightweight assertion runner to compare candidate runs against baseline trajectories.' },
    ],
    outcomes: [
      { metric: 'Full trace visibility', detail: 'Every agent turn, tool argument, and error is inspectable in a structured timeline.' },
      { metric: 'Cost control', detail: 'Pinpoints the exact step responsible for latency spikes or token bloat.' },
    ],
    lessons: [
      'You cannot optimize agent reliability without seeing the exact tool inputs and outputs at every step.',
      'Local-first SQLite trace storage makes developer iteration dramatically faster than remote-only SaaS dashboards.',
    ],
  },
  {
    slug: 'research-analysis-portfolio',
    title: 'Research & Analysis Portfolio',
    tagline: 'Years of long-form research and analytical writing for diverse clients.',
    description:
      'Published research papers, analytical reports, and technical deliverables across technology, business, and social sciences. Drafted, verified, and revised through iterative client review.',
    longDescription:
      'A sustained body of independent research and technical writing produced for clients across multiple domains. Each engagement begins with scoping the question, builds through source verification and synthesis, and ends with iterative revisions until the deliverable meets the client\'s brief. The work spans technology, business analysis, social sciences, and policy — a deliberately broad surface because research skill compounds when the domain rotates.',
    category: 'research',
    tags: ['Research', 'Technical Writing', 'Analysis'],
    stack: ['Google Scholar', 'JSTOR', 'Zotero', 'Grammarly', 'Word', 'Markdown'],
    role: 'Independent researcher & technical writer',
    duration: '2021 – Present',
    status: 'live',
    featured: true,
    datePublished: '2025-11-04',
    dateModified: '2026-05-26',
    problem:
      'Clients across academia, business, and policy work need rigorously sourced written analysis but rarely have the time (or training) to do their own literature review, source verification, and synthesis.',
    approach: [
      { label: 'Brief intake', detail: 'Translate the client\'s loose ask into a tight, answerable research question with explicit scope, audience, and deliverable shape.' },
      { label: 'Source discovery', detail: 'Lateral search across Google Scholar, JSTOR, government data portals, and industry reports. Prefer primary sources; record every link with date accessed.' },
      { label: 'Verification', detail: 'Triangulate every non-trivial claim across at least two independent sources. Flag anything I can\'t verify so the client knows where confidence is soft.' },
      { label: 'Synthesis & drafting', detail: 'Outline first, then write. Lead with the answer, then the evidence, then the caveats. Match the client\'s register.' },
      { label: 'Revision loop', detail: 'Deliver a v1 within the deadline, then incorporate client feedback in 1–2 short cycles. Final hand-off is editable + a frozen PDF.' },
    ],
    outcomes: [
      { metric: '100% on-time', detail: 'Every engagement delivered by or before the agreed deadline.' },
      { metric: '10,000+ sources', detail: 'Cited across deliverables, with link + access date for every reference.' },
      { metric: 'Repeat clients', detail: 'The majority of engagements come from returning clients or their referrals.' },
    ],
    lessons: [
      'Speed comes from outlining, not from typing faster.',
      'A source you can\'t link to in 5 seconds is a source you\'ll have to find again — record links immediately.',
      'Hard claims need at least two independent sources; soft claims need one and a hedge.',
      'Clients almost always want the answer in the first sentence, not the last.',
    ],
  },
  {
    slug: 'network-infrastructure-analysis',
    title: 'Network Infrastructure Analysis',
    tagline: 'Topology, security review, and segmentation recommendations for a mid-sized org.',
    description:
      'Analyzed network topology and security protocols for a mid-sized organization. Documented topology, identified bottlenecks, and recommended VLAN segmentation + firewall hardening.',
    longDescription:
      'A structured walkthrough of an existing organizational network: physical and logical topology, switch configurations, firewall rule sets, and the gap between current state and a defensible baseline. The deliverable was a written report with topology diagrams, a ranked list of risks, and a concrete remediation plan — written so a non-network engineer could understand what was at stake and what it would cost to fix.',
    category: 'networking',
    tags: ['Networking', 'Security', 'CCNA'],
    stack: ['Cisco IOS', 'Packet Tracer', 'Wireshark', 'draw.io', 'Nmap', 'VLAN', 'OSPF'],
    role: 'Network analyst (CCNA-trained)',
    duration: '6 weeks',
    status: 'completed',
    featured: true,
    datePublished: '2025-11-04',
    dateModified: '2026-05-26',
    problem:
      'The organization had grown its network organically over several years. Switches were flat-VLANed, firewall rules had accreted without review, and no current topology diagram existed. Leadership wanted to know what they had and where the bleeding was.',
    approach: [
      { label: 'Discovery', detail: 'Physical site walk, switch inventory, port mapping. Pulled running configs from every accessible managed device.' },
      { label: 'Topology mapping', detail: 'Built layer-1 / layer-2 / layer-3 diagrams in draw.io. Documented every VLAN, trunk, and gateway.' },
      { label: 'Traffic capture', detail: 'Short Wireshark captures at choke points to identify chatty subnets and unexpected broadcast traffic.' },
      { label: 'Security review', detail: 'Reviewed firewall rule sets for stale entries, overly-permissive any/any rules, and missing egress filtering.' },
      { label: 'Remediation plan', detail: 'Wrote a ranked list of fixes: VLAN segmentation for user/server/management traffic, ACL tightening, and a rolling firmware update plan.' },
    ],
    outcomes: [
      { metric: 'First topology diagram', detail: 'Organization had no current network diagram before this engagement — now they do.' },
      { metric: 'Ranked risk register', detail: 'Every finding tagged with severity, effort, and recommended fix so leadership could budget the work.' },
      { metric: 'Quick wins shipped', detail: 'The lowest-effort recommendations (firewall rule cleanup, switch firmware) were implemented during the engagement.' },
    ],
    lessons: [
      'A network you can\'t draw is a network you can\'t defend.',
      'Most "security issues" in small orgs are really documentation issues.',
      'Wireshark for ten minutes will teach you more than reading switch configs for an hour.',
      'Write recommendations so a CFO understands them, not just a network engineer.',
    ],
    furtherReading: [
      {
        title: 'VLANs and Trunking (CCNA Wiring Closet)',
        source: 'Cisco Networking Academy',
        url: 'https://www.netacad.com/',
      },
      {
        title: 'Wireshark User\'s Guide',
        source: 'wireshark.org',
        url: 'https://www.wireshark.org/docs/wsug_html_chunked/',
      },
      {
        title: 'Nmap Network Scanning — official reference',
        source: 'nmap.org',
        url: 'https://nmap.org/book/',
      },
    ],
  },
  {
    slug: 'it-support-knowledge-base',
    title: 'IT Support Knowledge Base',
    tagline: 'Centralized troubleshooting docs built during the TWASCO internship.',
    description:
      'Centralized documentation system for common IT issues, troubleshooting steps, and resolutions — built during the TWASCO internship to streamline first-line user support.',
    longDescription:
      'During my IT support internship at Thika Water and Sewerage Company, the same problems kept walking through the door: printer queues stuck, Outlook profiles broken, network shares missing. Each interaction took 15–30 minutes of diagnosis even when the fix was identical to the one I\'d done two days earlier. So I built a small, focused knowledge base — every recurring issue captured as a runbook, indexed by symptom rather than by underlying cause.',
    category: 'support',
    tags: ['Documentation', 'IT Support', 'Knowledge Management'],
    stack: ['Windows', 'Active Directory', 'OneDrive', 'Markdown', 'Notion'],
    role: 'IT support intern (frontline desk)',
    duration: 'May 2022 – Aug 2022',
    status: 'completed',
    datePublished: '2025-11-04',
    dateModified: '2026-01-18',
    problem:
      'Frontline support was reactive and unstructured. The same recurring issues consumed hours each week, and tribal knowledge lived only in the heads of the senior IT staff. New interns (myself included) had no fast path to competence.',
    approach: [
      { label: 'Triage logging', detail: 'For the first two weeks, kept a tally of every ticket: symptom in user\'s words, root cause, fix steps, time taken.' },
      { label: 'Pattern detection', detail: 'Sorted by frequency. The top 12 issues accounted for ~70% of tickets — exactly where to invest documentation effort.' },
      { label: 'Runbook writing', detail: 'Each of the top issues got a one-page runbook: symptom, likely causes ranked, step-by-step fix, escalation path. Indexed by symptom (what the user says) not cause (what we know).' },
      { label: 'Distribution', detail: 'Stored on the team OneDrive with a flat index. Walked every team member through the index and gathered corrections.' },
      { label: 'Feedback loop', detail: 'Added a "Last verified" date and a comment field to every runbook so anyone could note what changed.' },
    ],
    outcomes: [
      { metric: '95%+ first-touch resolution', detail: 'My ticket resolution rate climbed sharply once the runbooks existed — and stayed high.' },
      { metric: 'Faster onboarding', detail: 'Subsequent interns reported the runbooks as the single most useful resource for getting productive.' },
      { metric: '12 runbooks shipped', detail: 'Covering the most common recurring issues, written in plain language and tested by colleagues.' },
    ],
    lessons: [
      'Index by symptom, not by cause — users don\'t know the cause.',
      'The top 10 issues are usually 70% of the volume; document those first.',
      'A "Last verified" date keeps runbooks honest as systems drift.',
      'Documentation that nobody reads is invisible; walk people through it once.',
    ],
    furtherReading: [
      {
        title: 'ITIL 4 — Service Desk practice guidance',
        source: 'AXELOS',
        url: 'https://www.axelos.com/certifications/itil-service-management',
      },
      {
        title: 'Microsoft Learn — Windows client deployment & troubleshooting',
        source: 'Microsoft Learn',
        url: 'https://learn.microsoft.com/windows/',
      },
    ],
  },
  {
    slug: 'document-archive-digitization',
    title: 'Document Archive Digitization',
    tagline: '10,000+ corporate files categorized, indexed, and made retrievable.',
    description:
      'Categorized and digitized over 10,000 corporate files at Oxygène Marketing Communications. Designed a folder taxonomy that improved retrieval speed and preserved confidentiality.',
    longDescription:
      'A short, intense engagement at Oxygène Marketing Communications: convert years of accumulated paper and ad-hoc digital files into a structured, searchable archive — without leaking client-confidential material along the way. The constraint set ("fast, accurate, confidential") was the interesting part. Pure speed produces a mess. Pure accuracy never finishes. The taxonomy design had to make the right choice automatic for the team.',
    category: 'data',
    tags: ['Data Management', 'Process Design', 'Confidentiality'],
    stack: ['Windows', 'OCR scanner workflow', 'OneDrive', 'NTFS permissions', 'Naming conventions'],
    role: 'Document archive technician',
    duration: 'May 2023 – Jul 2023',
    status: 'completed',
    datePublished: '2025-11-04',
    dateModified: '2026-01-18',
    problem:
      'Years of corporate documents lived across paper, network shares, individual machines, and email. Retrieval was guesswork. Legal hold requests were painful. Sensitive material was sometimes one click from being exposed.',
    approach: [
      { label: 'Audit', detail: 'Sample-scanned the existing archive to understand what kinds of documents existed and which were sensitive.' },
      { label: 'Taxonomy design', detail: 'Three-level folder hierarchy: client → year → document type. Naming convention: YYYY-MM-DD_short-description.ext.' },
      { label: 'Access control', detail: 'NTFS permissions tiered: general / project-team / confidential. Confidential folders inherited deny-by-default with explicit grants.' },
      { label: 'Scanning workflow', detail: 'Bulk scanner with OCR enabled, files routed to a holding folder, then sorted into taxonomy by a second pass for QA.' },
      { label: 'Hand-off', detail: 'One-page user guide with examples of right and wrong naming, and a short walkthrough for the rest of the team.' },
    ],
    outcomes: [
      { metric: '10,000+ files', detail: 'Categorized and indexed into the new taxonomy in under three months.' },
      { metric: 'Faster retrieval', detail: 'Documents could be found by date or client in seconds rather than minutes of guessing.' },
      { metric: 'Zero confidentiality incidents', detail: 'Tiered NTFS permissions held throughout the engagement.' },
    ],
    lessons: [
      'A taxonomy is a UI — if the right choice isn\'t the easy choice, people will route around it.',
      'OCR-first scanning future-proofs the archive for full-text search.',
      'Confidentiality is a folder-permissions problem long before it\'s a culture problem.',
      'A naming convention written down beats a clever scheme nobody remembers.',
    ],
  },
];

export const projectCategories: Record<ProjectCategory, string> = {
  web: 'Full-Stack & Web',
  systems: 'Systems & Infrastructure',
  ai: 'AI & Data Pipelines',
  research: 'Research & Writing',
  networking: 'Networking',
  support: 'IT Support',
  data: 'Data Management',
};

/**
 * Single source of truth for project status presentation.
 *
 * Previously this map was duplicated (and diverged) in ProjectsBrowser,
 * Projects, and the case-study page. Typing it as `Record<ProjectStatus, …>`
 * makes TypeScript flag any new status value that isn't handled here, instead
 * of shipping `undefined` into a `.tone` lookup and white-screening the page.
 */
export const projectStatusMeta: Record<ProjectStatus, { label: string; tone: string }> = {
  live: { label: 'Live', tone: 'border-accent text-accent' },
  completed: { label: 'Completed', tone: 'border-text-primary text-text-primary' },
  archived: { label: 'Archived', tone: 'border-text-tertiary text-text-tertiary' },
  'in-progress': { label: 'In Progress', tone: 'border-accent text-accent' },
};

/** Lookup helper that degrades gracefully if a status ever slips through. */
export function getStatusMeta(status: ProjectStatus): { label: string; tone: string } {
  return projectStatusMeta[status] ?? { label: status, tone: 'border-border text-text-secondary' };
}

// Convenience helpers used by /projects pages.
// `cache` dedupes these across generateMetadata + the page render + related
// lookups within a single request, so a case study does 1 scan, not 3.
export const getProjectBySlug = cache((slug: string): Project | undefined =>
  projects.find((p) => p.slug === slug),
);

export function getProjectSlugs(): string[] {
  return projects.map((p) => p.slug);
}

export function getRelatedProjects(slug: string, n = 2): Project[] {
  const target = getProjectBySlug(slug);
  if (!target) return [];
  // Prefer same category, then same tag overlap, fallback any
  const sameCategory = projects.filter((p) => p.slug !== slug && p.category === target.category);
  if (sameCategory.length >= n) return sameCategory.slice(0, n);
  const byTagOverlap = projects
    .filter((p) => p.slug !== slug && !sameCategory.includes(p))
    .map((p) => ({ p, overlap: p.tags.filter((t) => target.tags.includes(t)).length }))
    .sort((a, b) => b.overlap - a.overlap)
    .map((x) => x.p);
  return [...sameCategory, ...byTagOverlap].slice(0, n);
}

// ── Social Links ──
export const socialLinks = [
  {
    name: 'Email',
    url: 'mailto:tatibaraka@gmail.com',
    icon: 'Mail',
  },
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com/in/tatibaraka',
    icon: 'Linkedin',
  },
  {
    name: 'GitHub',
    url: 'https://github.com/TatiShayo',
    icon: 'Github',
  },
  {
    name: 'WhatsApp',
    url: 'https://wa.me/254110018700',
    icon: 'MessageCircle',
  },
];

// ── Navigation ──
export const navLinks = [
  { name: 'Home', href: '#hero' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Contact', href: '#contact' },
];
