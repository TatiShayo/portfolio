'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ChevronDown, ArrowRight, Mail, FileDown } from 'lucide-react';
import { bio } from '@/lib/content';
import type { ISourceOptions } from '@tsparticles/engine';
import Typed from 'typed.js';

const Particles = dynamic(() => import('@tsparticles/react').then((m) => m.Particles), {
  ssr: false,
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

export default function Hero() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const typedRef = useRef<HTMLSpanElement>(null);
  const typedInstanceRef = useRef<Typed | null>(null);

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!typedRef.current || prefersReducedMotion) return;

    typedInstanceRef.current = new Typed(typedRef.current, {
      strings: [
        'IT Professional',
        'Academic Writer',
        'Problem Solver',
        'Tech Enthusiast',
      ],
      typeSpeed: 60,
      backSpeed: 35,
      backDelay: 2000,
      loop: true,
      cursorChar: '|',
      showCursor: true,
    });

    return () => {
      typedInstanceRef.current?.destroy();
    };
  }, [prefersReducedMotion]);

  const scrollTo = useCallback((id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const particlesOptions: ISourceOptions = {
    fpsLimit: 60,
    particles: {
      number: {
        value: typeof window !== 'undefined' && window.innerWidth < 768 ? 30 : 60,
        density: { enable: true, width: 1920 },
      },
      color: { value: '#10b981' },
      links: {
        enable: true,
        color: '#10b981',
        distance: 150,
        opacity: 0.15,
        width: 1,
      },
      move: {
        enable: true,
        speed: 0.6,
        direction: 'none' as const,
        random: true,
        outModes: { default: 'bounce' as const },
      },
      size: {
        value: { min: 1, max: 3 },
      },
      opacity: {
        value: 0.3,
        random: true,
      },
    },
    interactivity: {
      events: {
        onHover: {
          enable: true,
          mode: 'grab',
        },
      },
      modes: {
        grab: {
          distance: 140,
          links: {
            opacity: 0.3,
          },
        },
      },
    },
    detectRetina: true,
  };

  return (
    <section
      id="hero"
      className="hero-gradient relative min-h-screen flex items-center justify-center overflow-hidden px-4"
    >
      {/* tsParticles Background */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 pointer-events-none">
          <Particles
            id="hero-particles"
            options={particlesOptions}
            className="h-full w-full"
          />
        </div>
      )}

      {/* Floating decorative shapes */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            animate={{
              y: [0, -24, 0],
              rotate: [0, 6, 0],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute top-16 left-8 w-72 h-72 rounded-full bg-accent-muted blur-3xl opacity-20"
          />
          <motion.div
            animate={{
              y: [0, 20, 0],
              rotate: [0, -4, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: -3,
            }}
            className="absolute bottom-16 right-8 w-96 h-96 rounded-full bg-accent-muted blur-3xl opacity-10"
          />
          <motion.div
            animate={{
              y: [0, -16, 0],
              x: [0, 12, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: -1.5,
            }}
            className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full border border-accent/20 blur-sm opacity-30"
          />
          <motion.div
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.1, 0.18, 0.1],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: -2,
            }}
            className="absolute bottom-1/3 left-1/5 w-32 h-32 rounded-full bg-accent blur-2xl opacity-10"
          />
        </>
      )}

      {/* Main content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-3xl mx-auto text-center"
      >
        <motion.p
          variants={itemVariants}
          className="text-sm md:text-base font-medium text-accent mb-4 tracking-widest uppercase"
        >
          Hello, I&apos;m
        </motion.p>

        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-heading leading-tight mb-4"
        >
          <span className="gradient-text">Tati Baraka</span>{' '}
          <span className="text-text-primary">Shayo</span>
        </motion.h1>

        {/* Typed.js Subtitle */}
        <motion.div
          variants={itemVariants}
          className="mb-4"
        >
          <span className="text-lg sm:text-xl text-text-secondary font-medium">
            {bio.tagline.split(',')[0]},{' '}
          </span>
          <span
            ref={typedRef}
            className="text-lg sm:text-xl font-semibold text-accent"
          />
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="text-base sm:text-lg text-text-secondary/80 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {bio.summary}
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={() => scrollTo('#projects')}
            className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-accent text-white font-semibold text-base shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all duration-300 hover:scale-105 active:scale-95 backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            View My Work
            <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => scrollTo('#contact')}
            className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-border bg-bg-card/50 text-text-primary font-semibold text-base hover:bg-bg-card hover:border-accent/50 transition-all duration-300 hover:scale-105 active:scale-95 backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            <Mail className="h-5 w-5 text-accent" />
            Get In Touch
          </button>

          <a
            href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
            download
            className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-border/50 bg-bg-card/30 text-text-secondary font-medium text-sm hover:bg-bg-card hover:border-accent/30 hover:text-text-primary transition-all duration-300 hover:scale-105 active:scale-95 backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            <FileDown className="h-4 w-4" />
            CV
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-text-secondary/50 tracking-widest uppercase">
          Scroll
        </span>
        <motion.div
          animate={
            prefersReducedMotion
              ? {}
              : { y: [0, 8, 0] }
          }
          transition={
            prefersReducedMotion
              ? {}
              : { duration: 2, repeat: Infinity, ease: 'easeInOut' as const }
          }
        >
          <ChevronDown className="h-5 w-5 text-accent/60" />
        </motion.div>
      </motion.div>
    </section>
  );
}
