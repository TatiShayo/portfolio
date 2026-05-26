'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ExternalLink, GitBranch, ArrowUpRight, ArrowRight } from 'lucide-react';
import { projects } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';
import TiltCard from '@/components/TiltCard';

const itemVariants = {
  hidden: { opacity: 0, x: 40 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.1,
      ease: [0.25, 0.4, 0.25, 1] as const,
    },
  }),
};

export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: '-100px' });

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="projects" className="py-20" ref={sectionRef}>
        <div className="px-4">
          <SectionHeading title="Featured Projects" />
        </div>

        {/* Horizontal scroll hint */}
        <div className="px-4 max-w-6xl mx-auto mb-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
          <span>Scroll sideways</span>
          <ArrowRight className="h-3 w-3" />
        </div>

        {/* Horizontal scroll container */}
        <div className="overflow-x-auto overflow-y-hidden pb-6 scrollbar-hide">
          <div className="flex gap-6 px-4 md:px-[max(1rem,calc((100vw-72rem)/2+1rem))]">
            {projects.map((project, index) => (
              <motion.div
                key={project.title}
                custom={index}
                variants={itemVariants}
                initial="hidden"
                animate={isInView ? 'visible' : 'hidden'}
                className="shrink-0 w-80 sm:w-96"
              >
                <TiltCard className="h-full">
                  <div
                    className="brutalist-card p-6 h-full flex flex-col justify-between group"
                    data-cursor="VIEW"
                  >
                    {/* Header */}
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
                          Project {String(index + 1).padStart(2, '0')}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-text-tertiary group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>

                      <h3 className="text-base font-black font-heading uppercase text-text-primary mb-3 group-hover:text-accent transition-colors">
                        {project.title}
                      </h3>

                      <p className="text-xs text-text-secondary leading-relaxed font-sans mb-4">
                        {project.description}
                      </p>
                    </div>

                    {/* Tags + Links */}
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 text-[9px] font-bold font-mono uppercase tracking-wider border border-border text-text-primary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 pt-3 border-t border-border">
                        {project.link && project.link !== '#' && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-press flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-primary hover:text-accent transition-colors"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Live Preview
                          </a>
                        )}
                        {project.github && project.github !== '#' && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-press flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors"
                          >
                            <GitBranch className="h-3 w-3" />
                            View Source
                          </a>
                        )}
                        {!project.link && !project.github && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary/70">
                            Case study coming soon
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
