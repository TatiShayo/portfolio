// ── Static Content Data ──

export interface Project {
  title: string;
  description: string;
  tags: string[];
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
  tagline: 'IT Professional & Academic Writer',
  location: 'Kasarani, Nairobi, Kenya',
  email: 'tatibaraka@gmail.com',
  phone: '0110018700',
  cvUrl: '/TATI%20BARAKA%20SHAYO%20CV.pdf',
  summary: `Adaptable and proactive IT professional, nearing completion of a Bachelor's Degree in Information Technology, with hands-on experience in technical support, network troubleshooting, and IT security. Proven ability to provide effective user assistance and maintain system integrity in fast-paced environments.`,
  longBio: [
    "I'm an IT professional and academic writer based in Nairobi, Kenya. With a strong foundation in technical support, IT security, and research-based writing, I bridge the gap between technology and communication.",
    "My experience spans frontline IT support at Thika Water and Sewerage Company, document management at Oxygène Marketing Communications, and years of academic writing — producing high-quality, original content across diverse subjects. I'm currently completing my Bachelor's in Information Technology.",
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
  { name: 'Academic Writing & Research', level: 95, category: 'writing' },
  { name: 'Plagiarism-Free Content', level: 95, category: 'writing' },
  { name: 'Deadline Management', level: 90, category: 'soft' },
  { name: 'Communication & Collaboration', level: 88, category: 'soft' },
  { name: 'Problem-Solving & Research', level: 92, category: 'soft' },
  { name: 'Client Communication', level: 85, category: 'soft' },
];

// ── Experience ──
export const experience: Experience[] = [
  {
    role: 'Academic Writer',
    company: 'Freelance',
    location: 'Nairobi, Kenya',
    period: '2021 – Present',
    highlights: [
      'Conduct in-depth research on diverse academic topics across multiple disciplines',
      'Produce high-quality, original written content adhering to academic standards',
      'Manage multiple projects simultaneously while meeting tight deadlines',
      'Collaborate with clients to understand requirements and incorporate feedback',
      'Deliver exceptional, plagiarism-free content through iterative revisions',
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
export const projects: Project[] = [
  {
    title: 'Academic Writing Portfolio',
    description:
      'A collection of published academic papers, research essays, and client deliverables spanning business, technology, and social sciences.',
    tags: ['Research', 'Academic Writing', 'Editing'],
    github: '#',
  },
  {
    title: 'Network Infrastructure Analysis',
    description:
      'Comprehensive analysis of network topology and security protocols for a mid-sized organization, with recommendations for optimization.',
    tags: ['Networking', 'Security', 'Analysis'],
    github: '#',
  },
  {
    title: 'IT Support Knowledge Base',
    description:
      'Created a centralized documentation system for common IT issues, troubleshooting steps, and solutions to streamline user support.',
    tags: ['Documentation', 'IT Support', 'Knowledge Management'],
    github: '#',
  },
];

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
