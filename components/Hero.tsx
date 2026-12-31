'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Mail, FileDown, Eye, MapPin } from 'lucide-react';
import { bio } from '@/lib/content';
import Image from 'next/image';
import Typed from 'typed.js';
import CvModal from '@/components/CvModal';
import MagneticButton from '@/components/MagneticButton';
import NairobiClock from '@/components/NairobiClock';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.3, // matches the (reduced) loading screen duration
    },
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

// Character-by-character animation for the name
const nameLines = ['Tati', 'Baraka', 'Shayo'];

const charVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: 0.4 + i * 0.04, // stagger each character, snappier
      ease: [0.25, 0.4, 0.25, 1] as const,
    },
  }),
};

// Time-of-day greeting (Nairobi time). Resolved after hydration to avoid
// SSR/CSR mismatch — 'Karibu · Welcome' is the pre-hydration default.
function nairobiGreeting(): { sw: string; en: string } {
  const hour = Number(
    new Date().toLocaleString('en-GB', {
      timeZone: 'Africa/Nairobi',
      hour: '2-digit',
      hour12: false,
    })
  );
  if (hour >= 5 && hour < 12) return { sw: 'Habari ya asubuhi', en: 'Good morning' };
  if (hour >= 12 && hour < 17) return { sw: 'Habari ya mchana', en: 'Good afternoon' };
  if (hour >= 17 && hour < 21) return { sw: 'Habari ya jioni', en: 'Good evening' };
  return { sw: 'Karibu', en: 'Welcome' };
}

export default function Hero() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [greeting, setGreeting] = useState({ sw: 'Karibu', en: 'Welcome' });
  const [cvOpen, setCvOpen] = useState(false);
  const typedRef = useRef<HTMLSpanElement>(null);
  const typedInstanceRef = useRef<Typed | null>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  // Mouse parallax for portrait
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setGreeting(nairobiGreeting());
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Range: -15 to 15 pixels of movement
      mouseX.set(((e.clientX / innerWidth) - 0.5) * 30);
      mouseY.set(((e.clientY / innerHeight) - 0.5) * 20);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [prefersReducedMotion, mouseX, mouseY]);

  useEffect(() => {
    if (!typedRef.current || prefersReducedMotion) return;

    typedInstanceRef.current = new Typed(typedRef.current, {
      strings: [
        'Web Designer & Engineer',
        'Cybersecurity Specialist',
        'AI & Agent Automation',
        'Systems & Full-Stack Engineer',
      ],
      typeSpeed: 60,
      backSpeed: 35,
      backDelay: 2000,
      loop: true,
      cursorChar: '|',
      showCursor: true,
      startDelay: 1200, // wait for name reveal to finish
    });

    return () => {
      typedInstanceRef.current?.destroy();
    };
  }, [prefersReducedMotion]);

  const scrollTo = useCallback((id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Build character index counter across all lines
  let charCounter = 0;

  return (
    <>
    <section
      id="hero"
      className="relative min-h-screen flex items-center px-4 md:px-8 py-24"
    >
      <div className="max-w-6xl mx-auto w-full relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Top rule + bilingual greeting + live clock */}
          <motion.div variants={itemVariants}>
            <div className="editorial-rule-double" />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
              <span>
                <span className="text-accent">{greeting.sw}</span> · {greeting.en}
              </span>
              <NairobiClock />
            </div>
          </motion.div>

          {/* Main hero grid: name left, portrait right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-8 lg:py-12">
            {/* Left: Name with per-character animation */}
            <div className="lg:col-span-7 space-y-6">
              <h1
                aria-label="Tati Baraka Shayo"
                className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black font-heading leading-[0.9] tracking-tighter uppercase text-text-primary overflow-hidden"
              >
                {nameLines.map((line, lineIdx) => (
                  <span key={lineIdx} aria-hidden="true" className={`block ${lineIdx === 2 ? 'text-accent italic' : ''}`}>
                    {line.split('').map((char) => {
                      const idx = charCounter++;
                      return (
                        <motion.span
                          key={`${lineIdx}-${idx}`}
                          custom={idx}
                          variants={charVariants}
                          initial="hidden"
                          animate="visible"
                          className="inline-block"
                          style={{ willChange: 'transform, opacity' }}
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                  </span>
                ))}
              </h1>

              {/* Typed subtitle */}
              <motion.div
                variants={itemVariants}
                className="flex items-center gap-3 font-mono text-sm md:text-base text-text-secondary border-l-2 border-border pl-4"
              >
                <span className="text-text-tertiary">&gt;</span>
                <span>{bio.tagline.split('&')[0]} &amp; </span>
                <span
                  ref={typedRef}
                  className="text-accent font-bold"
                />
              </motion.div>
            </div>

            {/* Right: Portrait with mouse parallax */}
            <motion.div
              variants={itemVariants}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <div className="relative group" ref={portraitRef}>
                {/* Offset shadow frame */}
                <div className="absolute inset-0 translate-x-3 translate-y-3 border-2 border-border group-hover:translate-x-4 group-hover:translate-y-4 group-hover:border-accent transition-all duration-300" />
                
                {/* Portrait container with parallax */}
                <motion.div
                  style={{ x: springX, y: springY }}
                  className="relative w-64 h-80 sm:w-72 sm:h-96 md:w-80 md:h-[420px] border-2 border-border bg-bg-secondary overflow-hidden"
                >
                  <Image
                    src="/images/tati_portrait.jpg"
                    alt="Portrait of Tati Baraka Shayo"
                    fill
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    priority
                    sizes="(max-width: 768px) 256px, 320px"
                  />
                  
                  {/* Overlay label */}
                  <div className="absolute bottom-0 left-0 right-0 bg-bg-primary/90 backdrop-blur-sm px-4 py-2.5 border-t border-border">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary">Nairobi, Kenya</span>
                      <span className="h-2 w-2 bg-accent animate-pulse" />
                    </div>
                  </div>
                </motion.div>
                
                {/* Handwritten annotation */}
                <span className="absolute -bottom-8 -right-2 font-handwritten text-lg text-accent transform rotate-[-4deg] select-none hidden sm:block">
                  That&apos;s me! ↑
                </span>
              </div>
            </motion.div>
          </div>

          {/* Bio summary + info card row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {/* Bio Summary */}
            <div className="space-y-4">
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-sans max-w-lg">
                {bio.summary}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton>
                  <button
                    onClick={() => scrollTo('#projects')}
                    data-cursor="VIEW"
                    className="btn-press group inline-flex items-center gap-2 px-6 py-3 bg-text-primary text-bg-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors duration-200"
                  >
                    Explore My Work
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </MagneticButton>

                <MagneticButton>
                  <a
                    href={`mailto:tatibaraka@gmail.com?subject=${encodeURIComponent('Opportunity from your portfolio')}&body=${encodeURIComponent("Hi Tati,\n\nI came across your portfolio and would like to talk about...\n")}`}
                    data-cursor="SEND"
                    className="btn-press group inline-flex items-center gap-2 px-6 py-3 border border-border text-text-primary font-bold font-mono text-xs uppercase tracking-wider hover:bg-text-primary hover:text-bg-primary transition-colors duration-200"
                  >
                    <Mail className="h-4 w-4" />
                    Let&apos;s Connect
                  </a>
                </MagneticButton>

                <button
                  onClick={() => setCvOpen(true)}
                  data-cursor="VIEW"
                  className="btn-press group inline-flex items-center gap-1.5 px-4 py-3 border border-border-strong text-text-secondary font-mono text-xs uppercase tracking-wider hover:border-border hover:text-text-primary transition-colors duration-200"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Preview CV
                </button>

                <a
                  href="/TATI%20BARAKA%20SHAYO%20CV.pdf"
                  download
                  data-cursor="SAVE"
                  className="btn-press group inline-flex items-center gap-1.5 px-4 py-3 border border-border-strong text-text-tertiary font-mono text-xs uppercase tracking-wider hover:border-border hover:text-text-primary transition-colors duration-200"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>

            {/* Quick info card */}
            <div className="brutalist-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-text-tertiary">Quick Info</span>
                <span className="font-mono text-[10px] text-text-tertiary">01</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between py-1.5 border-b border-border/20">
                  <span className="text-text-tertiary uppercase tracking-wider">Education</span>
                  <span className="font-bold text-text-primary">B.Sc. in IT — JKUAT</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/20">
                  <span className="text-text-tertiary uppercase tracking-wider">Cert</span>
                  <span className="font-bold text-text-primary">Cisco CCNA I-III</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-border/20">
                  <span className="text-text-tertiary uppercase tracking-wider">Location</span>
                  <span className="font-bold text-text-primary flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Nairobi, KE
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-text-tertiary uppercase tracking-wider">Status</span>
                  <span className="font-bold text-accent">Available for Work</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bottom rule */}
          <motion.div variants={itemVariants} className="pt-8">
            <div className="editorial-rule" />
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-text-tertiary pt-4"
          >
            <div className="w-8 h-px bg-border" />
            <span>Scroll to explore</span>
            <motion.span
              animate={prefersReducedMotion ? {} : { y: [0, 4, 0] }}
              transition={prefersReducedMotion ? {} : { duration: 2, repeat: Infinity, ease: 'easeInOut' as const }}
            >
              ↓
            </motion.span>
          </motion.div>
        </motion.div>
      </div>
    </section>

      <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  );
}
