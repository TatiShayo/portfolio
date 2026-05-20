'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import { experience } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

export default function Experience() {
const sectionRef = useRef<HTMLDivElement>(null);
const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

return (
<section id="experience" className="py-24 px-4 relative" ref={sectionRef}>
{/* Section heading */}
<SectionHeading title="Experience" />

{/* Timeline */}
<div className="max-w-4xl mx-auto relative">
{/* Center line */}
<div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-border md:-translate-x-px" />

{/* Timeline entries */}
<div className="space-y-12 md:space-y-16">
{experience.map((entry, index) => {
const isLeft = index % 2 === 0;

return (
<TimelineEntry
key={entry.role + entry.company}
entry={entry}
index={index}
isLeft={isLeft}
isInView={isInView}
/>
);
})}
</div>
</div>
</section>
);
}

function TimelineEntry({
entry,
index,
isLeft,
isInView,
}: {
entry: (typeof experience)[0];
index: number;
isLeft: boolean;
isInView: boolean;
}) {
const entryRef = useRef<HTMLDivElement>(null);

const variants = {
hidden: {
opacity: 0,
x: isLeft ? -60 : 60,
},
visible: {
opacity: 1,
x: 0,
transition: {
duration: 0.6,
delay: 0.15 * index,
ease: [0.25, 0.4, 0.25, 1] as const,
},
},
};

return (
<motion.div
ref={entryRef}
initial="hidden"
animate={isInView ? 'visible' : 'hidden'}
variants={variants}
className={`relative flex flex-col md:flex-row items-start gap-6 md:gap-0 ${
isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
}`}
>
{/* Timeline dot */}
<div className="absolute left-6 md:left-1/2 w-4 h-4 -translate-x-1/2 mt-1.5 z-10">
<div className="w-4 h-4 rounded-full bg-accent border-4 border-bg-primary shadow-[0_0_12px_rgba(16,185,129,0.4)]" />
</div>

{/* Spacer for desktop alignment */}
<div className="hidden md:block md:w-[calc(50%-2rem)]" />

{/* Content card */}
<div className="ml-12 md:ml-0 md:w-[calc(50%-2rem)]">
<div className="p-6 rounded-xl bg-bg-card border border-border hover:border-accent/20 transition-colors duration-300">
{/* Role + company */}
<div className="flex items-start gap-3 mb-3">
<div className="flex-shrink-0 h-9 w-9 rounded-lg bg-accent-muted flex items-center justify-center">
<Briefcase className="h-4 w-4 text-accent" />
</div>
<div>
<h3 className="text-base sm:text-lg font-semibold text-text-primary">
{entry.role}
</h3>
<p className="text-sm text-accent font-medium mt-0.5">
{entry.company}
</p>
</div>
</div>

{/* Meta: period + location */}
<div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-text-secondary">
<span className="flex items-center gap-1.5">
<Calendar className="h-3.5 w-3.5" />
{entry.period}
</span>
<span className="flex items-center gap-1.5">
<MapPin className="h-3.5 w-3.5" />
{entry.location}
</span>
</div>

{/* Highlights */}
<ul className="space-y-2">
{entry.highlights.map((highlight) => (
<li
key={highlight}
className="flex items-start gap-2 text-sm text-text-secondary leading-relaxed"
>
<span className="flex-shrink-0 h-1.5 w-1.5 rounded-full bg-accent/60 mt-2" />
{highlight}
</li>
))}
</ul>
</div>
</div>
</motion.div>
);
}
