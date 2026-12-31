'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Wrench, PenLine, Users } from 'lucide-react';
import { skills } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';
import RadarChart from './RadarChart';

const categoryConfig = {
  technical: {
    icon: Wrench,
    label: 'Technical & Systems',
    description: 'IT infrastructure, installation, and troubleshooting',
  },
  writing: {
    icon: PenLine,
    label: 'Technical Writing & Research',
    description: 'Research, analysis, documentation, and reporting',
  },
  soft: {
    icon: Users,
    label: 'Communication & Collaboration',
    description: 'Interpersonal coordination and problem-solving',
  },
} as const;

type CategoryKey = keyof typeof categoryConfig;
const categoryKeys: CategoryKey[] = ['technical', 'writing', 'soft'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

export default function Skills() {
  const sectionRef = useRef<HTMLDivElement>(null);
  // once: true — re-running the reveal (and the 0.8s bar tweens) on every
  // scroll pass made content blink out when scrolling back up.
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const groupedSkills = categoryKeys.reduce<Record<string, typeof skills>>(
    (acc, key) => {
      acc[key] = skills.filter((s) => s.category === key);
      return acc;
    },
    {},
  );

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="skills" className="py-20 px-4" ref={sectionRef}>
        <SectionHeading title="Skills & Expertise" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start max-w-6xl mx-auto">
          {/* Left Column: Interactive Radar Chart */}
          <div className="lg:col-span-5 flex justify-center lg:sticky lg:top-24">
            <RadarChart />
          </div>

          {/* Right Column: Detailed Skill Progress Lists */}
          <div className="lg:col-span-7 w-full">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              className="space-y-12"
            >
              {categoryKeys.map((category) => {
                const config = categoryConfig[category];
                const Icon = config.icon;
                const groupSkills = groupedSkills[category];

                return (
                  <motion.div key={category} variants={itemVariants} className="space-y-5">
                    {/* Category Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b-2 border-border">
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-text-primary" />
                        <div>
                          <h3 className="text-sm font-black font-heading uppercase tracking-wide text-text-primary">
                            {config.label}
                          </h3>
                          <p className="text-[10px] text-text-tertiary font-sans mt-0.5">
                            {config.description}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-text-tertiary uppercase tracking-wider">
                        {groupSkills.length} skills
                      </span>
                    </div>

                    {/* Skills Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {groupSkills.map((skill) => (
                        <motion.div
                          key={skill.name}
                          variants={itemVariants}
                          className="brutalist-card-sm p-4 group"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-xs font-bold text-text-primary font-mono uppercase tracking-wide group-hover:text-accent transition-colors">
                              {skill.name}
                            </h4>
                            <span className="font-mono text-[10px] font-bold text-accent">{skill.level}%</span>
                          </div>

                          {/* Progress bar. The numeric value is already printed
                              above, so the bar is marked decorative rather than
                              exposing a second, unlabelled reading of it. */}
                          <div
                            role="progressbar"
                            aria-hidden="true"
                            className="h-1 bg-bg-secondary border border-border-strong"
                          >
                            <motion.div
                              className="h-full bg-text-primary group-hover:bg-accent transition-colors"
                              initial={{ width: 0 }}
                              animate={isInView ? { width: `${skill.level}%` } : { width: 0 }}
                              transition={{
                                duration: 0.8,
                                ease: 'easeOut',
                              }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
