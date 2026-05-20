'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { MapPin, Mail, Phone } from 'lucide-react';
import { bio } from '@/lib/content';
import SectionHeading from '@/components/SectionHeading';

const infoCards = [
  { icon: MapPin, label: 'Location', value: bio.location },
  { icon: Mail, label: 'Email', value: bio.email, href: `mailto:${bio.email}` },
  { icon: Phone, label: 'Phone', value: bio.phone, href: `tel:${bio.phone}` },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const paragraphs = bio.longBio.split('\n\n');

  return (
    <section id="about" className="py-24 px-4 relative" ref={sectionRef}>
      <SectionHeading title="About Me" />

      {/* Two-column layout */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16"
      >
        {/* Text column */}
        <div className="lg:col-span-3 space-y-6">
          {paragraphs.map((paragraph, index) => (
            <motion.p
              key={index}
              variants={itemVariants}
              className="text-base sm:text-lg text-text-secondary leading-relaxed"
            >
              {paragraph}
            </motion.p>
          ))}
        </div>

        {/* Decorative / Info column */}
        <div className="lg:col-span-2">
          <motion.div
            variants={itemVariants}
            className="space-y-4"
          >
            {infoCards.map((card) => {
              const Icon = card.icon;
              const content = (
                <div className="group flex items-start gap-4 p-5 rounded-xl bg-bg-card border border-border hover:border-accent/30 transition-colors duration-300">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-accent-muted flex items-center justify-center">
                    <Icon className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary/60 uppercase tracking-wider font-medium">
                      {card.label}
                    </p>
                    <p className="text-sm sm:text-base text-text-primary font-medium mt-0.5">
                      {card.value}
                    </p>
                  </div>
                </div>
              );

              return card.href ? (
                <a
                  key={card.label}
                  href={card.href}
                  className="block"
                >
                  {content}
                </a>
              ) : (
                <div key={card.label}>{content}</div>
              );
            })}
          </motion.div>

          {/* Decorative element */}
          <motion.div
            variants={itemVariants}
            className="mt-8 p-6 rounded-xl bg-gradient-to-br from-accent/5 to-transparent border border-accent/10"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs text-text-secondary/60 uppercase tracking-wider font-medium">
                Currently
              </span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              Completing a Bachelor&apos;s Degree in Information Technology &middot; Open for opportunities
            </p>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
