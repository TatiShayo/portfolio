'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Wrench, PenLine, Users } from 'lucide-react';
import { skills } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

const categoryConfig = {
technical: {
icon: Wrench,
label: 'Technical',
badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
},
writing: {
icon: PenLine,
label: 'Writing',
badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
},
soft: {
icon: Users,
label: 'Soft Skills',
badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
},
} as const;

const containerVariants = {
hidden: { opacity: 0 },
visible: {
opacity: 1,
transition: {
staggerChildren: 0.08,
},
},
};

const cardVariants = {
hidden: { opacity: 0, y: 40 },
visible: {
opacity: 1,
y: 0,
transition: { duration: 0.5, ease: [0.25, 0.4, 0.25, 1] as const },
},
};

export default function Skills() {
const sectionRef = useRef<HTMLDivElement>(null);
const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

return (
<section id="skills" className="py-24 px-4 relative" ref={sectionRef}>
{/* Section heading */}
<SectionHeading title="Skills &amp; Expertise" />

{/* Skills grid */}
<motion.div
variants={containerVariants}
initial="hidden"
animate={isInView ? 'visible' : 'hidden'}
className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
>
{skills.map((skill) => {
const config = categoryConfig[skill.category];
const Icon = config.icon;

return (
<motion.div
key={skill.name}
variants={cardVariants}
className="group p-5 rounded-xl bg-bg-card border border-border hover:border-accent/30 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5"
>
{/* Header: icon + category badge */}
<div className="flex items-center justify-between mb-3">
<div className="h-8 w-8 rounded-lg bg-accent-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
<Icon className="h-4 w-4 text-accent" />
</div>
<span
className={`px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border ${config.badgeClass}`}
>
{config.label}
</span>
</div>

{/* Skill name */}
<h3 className="text-sm font-semibold text-text-primary mb-3 leading-snug">
{skill.name}
</h3>

{/* Animated progress bar */}
<div className="relative">
<div className="h-1.5 w-full rounded-full bg-bg-secondary overflow-hidden">
<motion.div
className="h-full rounded-full bg-gradient-to-r from-accent to-accent-hover"
initial={{ width: 0 }}
animate={
isInView
? { width: `${skill.level}%` }
: { width: 0 }
}
transition={{
duration: 0.8,
delay: 0.2,
ease: [0.25, 0.4, 0.25, 1] as const,
}}
/>
</div>
<span className="absolute -top-6 right-0 text-[11px] font-semibold text-text-secondary">
{skill.level}%
</span>
</div>
</motion.div>
);
})}
</motion.div>
</section>
);
}
