'use client';

import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import Hero from '@/components/Hero';
import MarqueeTicker from '@/components/MarqueeTicker';
import StatsCounter from '@/components/StatsCounter';

const About = dynamic(() => import('@/components/About'));
const Skills = dynamic(() => import('@/components/Skills'));
const Projects = dynamic(() => import('@/components/Projects'));
const Testimonials = dynamic(() => import('@/components/Testimonials'));
const Experience = dynamic(() => import('@/components/Experience'));
const Contact = dynamic(() => import('@/components/Contact'));
const InteractiveShell = dynamic(() => import('@/components/InteractiveShell'));

const marqueeItems = [
  'IT Professional',
  'Researcher',
  'Network Admin',
  'Cisco CCNA',
  'Technical Support',
  'Problem Solver',
  'Nairobi, Kenya',
  'Available for Work',
];

// Second row scrolls the opposite way — services / capabilities.
const marqueeItemsAlt = [
  'IT Support',
  'Network Admin',
  'Research & Writing',
  'Cisco CCNA',
  'Technical Documentation',
  'Problem Solver',
];

export default function Home() {
  return (
    <motion.main
      id="hero-main"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="pb-16 md:pb-0" /* padding for mobile bottom nav */
    >
      <Hero />
      <MarqueeTicker items={marqueeItems} speed={25} />
      <MarqueeTicker items={marqueeItemsAlt} speed={32} direction="right" className="border-t-0" />
      <StatsCounter />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <InteractiveShell />
      <Testimonials />
      <Contact />
    </motion.main>
  );
}
