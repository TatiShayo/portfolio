// ── Static Content Data ──

export type ProjectStatus = 'live' | 'completed' | 'archived' | 'in-progress';
export type ProjectCategory = 'research' | 'networking' | 'support' | 'data' | 'web';

export interface ProjectTimelineStep {
  label: string;
  detail: string;
}

export interface ProjectOutcome {
  metric: string;
  detail: string;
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
  tagline: 'IT Professional & Researcher',
  location: 'Kasarani, Nairobi, Kenya',
  email: 'tatibaraka@gmail.com',
  phone: '+254 110 018 700',
  phoneE164: '+254110018700', // tel: link target — E.164 format
  cvUrl: '/TATI%20BARAKA%20SHAYO%20CV.pdf',
  summary: `Adaptable and proactive IT professional, nearing completion of a Bachelor's Degree in Information Technology, with hands-on experience in technical support, network troubleshooting, and IT security. Proven ability to provide effective user assistance and maintain system integrity in fast-paced environments.`,
  longBio: [
    "I'm an IT professional and independent researcher based in Nairobi, Kenya. With a strong foundation in technical support, IT security, and research-driven writing, I bridge the gap between technology and communication.",
    "My experience spans frontline IT support at Thika Water and Sewerage Company, document management at Oxygène Marketing Communications, and years of independent research — producing high-quality, well-sourced content across diverse subjects. I'm currently completing my Bachelor's in Information Technology.",
    "I'm driven by a commitment to reliability, continuous learning, and using technology to solve real problems. I'm seeking to leverage my skills in a role where I can contribute to meaningful work — ideally within organizations that make a difference.",
  ].join('\n\n'),
};

// ── Skills ──
export const skills: Skill[] = [
  { name: 'IT Support & Troubleshooting', level: 92, category: 'technical' },
  { name: 'Network Connectivity Support', level: 85, category: 'technical' },
  { name: 'Hardware & Software Installation', level: 88, category: 'technical' },
  { name: 'IT Security & Data Backup', level: 80, category: 'technical' },
  { name: 'Windows OS Environments', level: 90, category: 'technical' },
  { name: 'Technical Documentation', level: 85, category: 'technical' },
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
export const projects: Project[] = [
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
  research: 'Research & Writing',
  networking: 'Networking',
  support: 'IT Support',
  data: 'Data Management',
  web: 'Web Development',
};

// Convenience helpers used by /projects pages
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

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
    url: 'https://github.com/tatibaraka',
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
