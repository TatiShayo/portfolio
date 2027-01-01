import dynamic from 'next/dynamic';
import { pageMetadata, SITE_TITLE, SITE_DESCRIPTION } from '@/lib/metadata';
import Hero from '@/components/Hero';
import MarqueeTicker from '@/components/MarqueeTicker';
import StatsCounter from '@/components/StatsCounter';

// Below-fold sections are lazy-loaded so they stay out of the initial bundle.

const About = dynamic(() => import('@/components/About'));
const Skills = dynamic(() => import('@/components/Skills'));
const Projects = dynamic(() => import('@/components/Projects'));
const Testimonials = dynamic(() => import('@/components/Testimonials'));
const Experience = dynamic(() => import('@/components/Experience'));
const Contact = dynamic(() => import('@/components/Contact'));
const InteractiveShell = dynamic(() => import('@/components/InteractiveShell'));

// Identity / positioning — repeated twice in opposite directions for the
// editorial double marquee.
const marqueeItems = [
  'Systems Engineer',
  'Full-Stack Developer',
  'Rust & Go',
  'Python & AI',
  'Next.js & TypeScript',
  'Cisco CCNA',
  'Nairobi, Kenya',
  'Available for Work',
];

// Second row scrolls the opposite way — services / capabilities.
const marqueeItemsAlt = [
  'Distributed Systems',
  'Full-Stack Web Apps',
  'AI & Data Pipelines',
  'Network Admin',
  'IT Support & Security',
  'Research & Writing',
];

export const metadata = pageMetadata({
  path: '/',
  socialTitle: SITE_TITLE,
  description: SITE_DESCRIPTION,
});

/**
 * Server Component.
 *
 * This was `'use client'` + a framer-motion `<motion.main>` fade, which forced
 * the whole page shell through the JS bundle and gated a 0.4s opacity
 * animation on top of the loading screen. The fade is now a CSS keyframe
 * (see globals.css `.page-enter`), so the shell ships as markup and the
 * client islands stay isolated.
 */
export default function Home() {
  return (
    <main
      id="hero-main"
      className="page-enter pb-16 md:pb-0" /* padding for mobile bottom nav */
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
    </main>
  );
}
