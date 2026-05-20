'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ExternalLink, GitBranch } from 'lucide-react';
import { projects } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

const containerVariants = {
hidden: { opacity: 0 },
visible: {
opacity: 1,
transition: {
staggerChildren: 0.15,
},
},
};

const cardVariants = {
hidden: { opacity: 0, y: 40 },
visible: {
opacity: 1,
y: 0,
transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
},
};

export default function Projects() {
const sectionRef = useRef<HTMLDivElement>(null);
const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

return (
<section id="projects" className="py-28 px-4 relative" ref={sectionRef}>
{/* Section heading */}
<SectionHeading title="Featured Projects" />

{/* Projects grid */}
<motion.div
variants={containerVariants}
initial="hidden"
animate={isInView ? 'visible' : 'hidden'}
className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
>
{projects.map((project, index) => (
      <motion.div
              key={project.title}
              variants={cardVariants}
              whileHover={{ scale: 1.03, y: -6 }}
              transition={{ duration: 0.4, ease: 'ease-elastic-3' as any }}
              className="group"
            >
              <div
                className="relative h-full p-6 rounded-xl bg-bg-card border border-border hover:border-accent/40 hover:shadow-xl hover:shadow-accent/10 transition-all duration-500 hover:bg-bg-card/80"
              >
{/* Card number indicator */}
<div className="text-4xl font-bold font-heading text-accent/10 absolute top-4 right-4 select-none">
{String(index + 1).padStart(2, '0')}
</div>

{/* Title */}
<h3
className="text-lg font-semibold text-text-primary mb-3 relative z-10"
style={{ transform: 'translateZ(30px)' }}
>
{project.title}
</h3>

{/* Description */}
<p
className="text-sm text-text-secondary leading-relaxed mb-5 relative z-10"
style={{ transform: 'translateZ(20px)' }}
>
{project.description}
</p>

{/* Tech tags */}
<div
className="flex flex-wrap gap-2 mb-5 relative z-10"
style={{ transform: 'translateZ(15px)' }}
>
{project.tags.map((tag) => (
<span
key={tag}
className="px-2.5 py-1 text-xs font-medium rounded-full bg-accent-muted text-accent border border-accent/10"
>
{tag}
</span>
))}
</div>

{/* Links */}
<div
className="flex items-center gap-4 relative z-10"
style={{ transform: 'translateZ(25px)' }}
>
{project.link && (
<a
href={project.link}
target="_blank"
rel="noopener noreferrer"
className="flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
>
<ExternalLink className="h-3.5 w-3.5" />
Live Demo
</a>
)}
{project.github && (
<a
href={project.github}
target="_blank"
rel="noopener noreferrer"
className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
>
<GitBranch className="h-3.5 w-3.5" />
Source
</a>
)}
</div>
</div>
</motion.div>
))}
</motion.div>
</section>
);
}
