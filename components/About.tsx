'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { MapPin, Mail, Phone, GraduationCap, FileDown, Calendar } from 'lucide-react';
import { bio, education } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';
import TiltCard from '@/components/TiltCard';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null);
  // `once: true` — with `once: false` the section faded back to opacity 0
  // every time the user scrolled back past it.
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const paragraphs = bio.longBio.split('\n\n');

  return (
    <>
      <div className="max-w-6xl mx-auto editorial-rule" />
      <section id="about" className="py-20 px-4" ref={sectionRef}>
        <SectionHeading title="About Me" />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Biography Card */}
          <motion.div variants={itemVariants} className="md:col-span-2">
            <div className="brutalist-card p-6 md:p-8 h-full flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">Biography</span>
                  <span className="font-mono text-[10px] text-text-tertiary">01</span>
                </div>

                <div className="space-y-4 text-sm text-text-secondary leading-relaxed font-sans">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-border mt-6 flex justify-between items-center flex-wrap gap-4">
                <span className="font-mono text-[10px] text-text-tertiary uppercase">{bio.cvLabel}</span>
                <a
                  href={bio.cvUrl}
                  download
                  className="btn-press group inline-flex items-center gap-2 px-5 py-2.5 bg-text-primary text-bg-primary font-mono font-bold text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-200"
                >
                  <FileDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
                  Download CV
                </a>
              </div>
            </div>
          </motion.div>

          {/* Contact Info Card */}
          <motion.div variants={itemVariants}>
            <div className="brutalist-card p-6 h-full flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">Contact</span>
                  <span className="font-mono text-[10px] text-text-tertiary">02</span>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  <div className="py-2 border-b border-border/30">
                    <div className="flex items-center gap-2 text-text-tertiary uppercase text-[10px] tracking-wider mb-1">
                      <MapPin className="h-3 w-3" />
                      <span>Location</span>
                    </div>
                    <p className="text-text-primary font-bold text-[11px]">{bio.location}</p>
                  </div>

                  <a href={`mailto:${bio.email}`} className="group block py-2 border-b border-border/30 hover:text-accent transition-colors">
                    <div className="flex items-center gap-2 text-text-tertiary uppercase text-[10px] tracking-wider mb-1">
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      <span>Email</span>
                    </div>
                    <p className="text-text-primary font-bold text-[11px] break-all group-hover:text-accent transition-colors">{bio.email}</p>
                  </a>

                  <a href={`tel:${bio.phoneE164}`} className="group block py-2 border-b border-border/30 hover:text-accent transition-colors">
                    <div className="flex items-center gap-2 text-text-tertiary uppercase text-[10px] tracking-wider mb-1">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>Phone</span>
                    </div>
                    <p className="text-text-primary font-bold text-[11px] group-hover:text-accent transition-colors">{bio.phone}</p>
                  </a>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-border">
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className="h-2 w-2 bg-accent" />
                  <span className="text-text-tertiary uppercase tracking-wider">Availability:</span>
                  <span className="text-accent font-bold">Open to Work</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Education Timeline */}
          <motion.div variants={itemVariants} className="md:col-span-2">
            <div className="brutalist-card p-6 md:p-8 h-full">
              <div className="flex items-center justify-between pb-3 border-b border-border mb-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
                  <GraduationCap className="h-4 w-4 text-text-primary" />
                  <span>Education & Certifications</span>
                </div>
                <span className="font-mono text-[10px] text-text-tertiary">03</span>
              </div>

              {/* The node is positioned from the item, which starts 26px in from
                  the rail's container (2px border + pl-6). Rail centre (1px)
                  minus half the node (6px) minus that inset = -31px. */}
              <div className="relative pl-6 border-l-2 border-border space-y-6">
                {education.map((edu, idx) => (
                  <div key={edu.course + edu.period} className="relative group">
                    {/* Timeline node */}
                    <div className="absolute -left-[31px] top-1 h-3 w-3 bg-text-primary group-hover:bg-accent transition-colors duration-200" />

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-text-primary font-heading">
                          {edu.course}
                        </h3>
                        <span className="font-mono text-[10px] text-text-tertiary flex items-center gap-1 border border-border px-2 py-0.5">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {edu.period}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary font-medium">{edu.institution}</p>
                      {edu.details && (
                        <p className="text-[11px] text-text-tertiary italic font-sans">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Professional Standards Card */}
          <motion.div variants={itemVariants}>
            <div className="brutalist-card p-6 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">Standards</span>
                  <span className="font-mono text-[10px] text-text-tertiary">04</span>
                </div>

                <div className="space-y-3 font-mono text-[11px]">
                  <div className="flex justify-between py-1.5 border-b border-border/30">
                    <span className="text-text-tertiary uppercase tracking-wider">Preferred OS</span>
                    <span className="font-bold text-text-primary">Windows & Linux</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-border/30">
                    <span className="text-text-tertiary uppercase tracking-wider">Research</span>
                    <span className="font-bold text-text-primary">10,000+ Sources</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-border/30">
                    <span className="text-text-tertiary uppercase tracking-wider">IT Tickets</span>
                    <span className="font-bold text-accent">95%+ Resolved</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-border/30">
                    <span className="text-text-tertiary uppercase tracking-wider">Originality</span>
                    <span className="font-bold text-accent">100% Unique</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-text-tertiary uppercase tracking-wider">Delivery</span>
                    <span className="font-bold text-accent">100% On-Time</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-border">
                <div className="w-full bg-bg-secondary h-1">
                  <div className="h-full bg-accent w-full" />
                </div>
                <p className="font-mono text-[9px] text-text-tertiary uppercase tracking-wider mt-2">Ready for Work</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>
    </>
  );
}
