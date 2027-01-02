'use client';

import { useState, useEffect, useRef, useCallback, type CSSProperties } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Mail, FileDown, Eye, MapPin } from 'lucide-react';
import { bio } from '@/lib/content';
import Image from 'next/image';
import CvModal from '@/components/CvModal';
import MagneticButton from '@/components/MagneticButton';
import NairobiClock from '@/components/NairobiClock';

// Entrance animation is CSS (`.hero-rise` in globals.css): the server-rendered
// hero is visible as soon as it paints, without waiting for JavaScript.
const delay = (ms: number) => ({ '--rise-delay': `${ms}ms` }) as CSSProperties;

const nameLines = ['Tati', 'Baraka', 'Shayo'];

const roles = [
  'Web Designer & Engineer',
  'Cybersecurity Specialist',
  'AI & Agent Automation',
  'Systems & Full-Stack Engineer',
];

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
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(roles[0].length);
  const [phase, setPhase] = useState<'pause' | 'deleting' | 'typing'>('pause');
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
    if (prefersReducedMotion) return;
    const current = roles[roleIdx];

    if (phase === 'pause') {
      const t = setTimeout(() => setPhase('deleting'), 2200);
      return () => clearTimeout(t);
    }

    if (phase === 'deleting') {
      if (charCount > 0) {
        const t = setTimeout(() => setCharCount((c) => c - 1), 32);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => {
        setRoleIdx((i) => (i + 1) % roles.length);
        setPhase('typing');
      }, 220);
      return () => clearTimeout(t);
    }

    if (charCount < current.length) {
      const t = setTimeout(() => setCharCount((c) => c + 1), 58);
      return () => clearTimeout(t);
    }
    setPhase('pause');
  }, [prefersReducedMotion, roleIdx, charCount, phase]);

  const scrollTo = useCallback((id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Character index across all lines, for the staggered reveal
  let charCounter = 0;

  return (
    <>
    <section
      id="hero"
      className="relative min-h-screen flex items-center px-4 md:px-8 py-24"
    >
      <div className="max-w-6xl mx-auto w-full relative z-10">
        <div>
          {/* Top rule + bilingual greeting + live clock */}
          <div className="hero-rise" style={delay(0)}>
            <div className="editorial-rule-double" />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 font-mono text-[10px] uppercase tracking-widest text-text-tertiary">
              <span>
                <span className="text-accent">{greeting.sw}</span> · {greeting.en}
              </span>
              <NairobiClock />
            </div>
          </div>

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
                        <span
                          key={`${lineIdx}-${idx}`}
                          className="hero-rise inline-block"
                          style={delay(idx * 30)}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </h1>

              {/* Typed subtitle */}
              <div
                style={delay(200)}
                className="hero-rise flex items-center gap-2 min-h-[1.5rem] font-mono text-sm md:text-base text-text-secondary border-l-2 border-border pl-4"
              >
                <span className="text-text-tertiary" aria-hidden="true">&gt;</span>
                <span className="text-accent font-bold">
                  {roles[roleIdx].slice(0, charCount)}
                  {!prefersReducedMotion && (
                    <span aria-hidden="true" className="inline-block ml-0.5 font-normal animate-pulse">
                      |
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Right: Portrait with mouse parallax */}
            <div
              style={delay(0)}
              className="hero-slide lg:col-span-5 flex justify-center lg:justify-end"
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
            </div>
          </div>

          {/* Bio summary + info card row */}
          <div style={delay(250)} className="hero-rise grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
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
                  <span className="font-bold text-text-primary">BIT — KCAU · JKUAT</span>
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
          </div>

          {/* Bottom rule */}
          <div style={delay(300)} className="hero-rise pt-8">
            <div className="editorial-rule" />
          </div>

          {/* Scroll indicator */}
          <div
            style={delay(350)}
            className="hero-rise flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-text-tertiary pt-4"
          >
            <div className="w-8 h-px bg-border" />
            <span>Scroll to explore</span>
            <motion.span
              animate={prefersReducedMotion ? {} : { y: [0, 4, 0] }}
              transition={prefersReducedMotion ? {} : { duration: 2, repeat: Infinity, ease: 'easeInOut' as const }}
            >
              ↓
            </motion.span>
          </div>
        </div>
      </div>
    </section>

      <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  );
}
