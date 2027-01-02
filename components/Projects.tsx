'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, ArrowRight, ArrowLeft } from 'lucide-react';
import { projects, projectCategories, getStatusMeta } from '@/lib/content';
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

// The section is titled "Featured Projects", so it must actually filter.
// It previously rendered every project, making the heading a lie the moment a
// non-featured entry existed in the data.
const featuredProjects = projects.filter((p) => p.featured);

export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const scrollerRef = useRef<HTMLDivElement>(null);

  // A plain mouse wheel cannot scroll sideways, so offer buttons as well.
  const scrollByCard = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    const card = scroller?.querySelector<HTMLElement>('[data-project-card]');
    if (!scroller || !card) return;
    scroller.scrollBy({ left: direction * (card.offsetWidth + 24), behavior: 'smooth' });
  };

  const arrowButton =
    'btn-press h-8 w-8 inline-flex items-center justify-center border border-border text-text-primary hover:bg-text-primary hover:text-bg-primary transition-colors';

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="projects" className="py-20" ref={sectionRef}>
        <div className="px-4">
          <SectionHeading title="Featured Projects" />
        </div>

        {/* Hint + view-all link */}
        <div className="px-4 max-w-6xl mx-auto mb-6 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
            <span>Scroll sideways</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">· cards link to full case studies</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <button type="button" onClick={() => scrollByCard(-1)} aria-label="Scroll to previous project" className={arrowButton}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => scrollByCard(1)} aria-label="Scroll to next project" className={arrowButton}>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-text-primary hover:text-accent transition-colors font-bold"
            >
              View all projects
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Horizontal scroll container. A scroll container with no keyboard
            affordance fails WCAG 2.1.1 — give it a focusable, labelled role so
            arrow keys work once it receives focus. */}
        <div
          ref={scrollerRef}
          role="region"
          aria-label="Featured projects, horizontally scrollable"
          tabIndex={0}
          className="overflow-x-auto overflow-y-hidden pb-6 scrollbar-hide focus-ring"
        >
          <div className="flex gap-6 px-4 md:px-[max(1rem,calc((100vw-72rem)/2+1rem))]">
            {featuredProjects.map((project, index) => (
              <motion.div
                key={project.slug}
                data-project-card
                custom={index}
                variants={itemVariants}
                initial="hidden"
                animate={isInView ? 'visible' : 'hidden'}
                className="shrink-0 w-80 sm:w-96"
              >
                <TiltCard className="h-full">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="brutalist-card p-6 h-full flex flex-col justify-between group block"
                    data-cursor="VIEW"
                  >
                    {/* Header */}
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
                            {projectCategories[project.category]}
                          </span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-text-tertiary group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" aria-hidden="true" />
                      </div>

                      <h3 className="text-base font-black font-heading uppercase text-text-primary mb-3 group-hover:text-accent transition-colors">
                        {project.title}
                      </h3>

                      <p className="text-xs text-text-secondary leading-relaxed font-sans mb-4 line-clamp-4">
                        {project.tagline}
                      </p>
                    </div>

                    {/* Tags + status */}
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

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <span
                          className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${getStatusMeta(project.status).tone}`}
                        >
                          {getStatusMeta(project.status).label}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-text-tertiary group-hover:text-accent transition-colors">
                          Read →
                        </span>
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
