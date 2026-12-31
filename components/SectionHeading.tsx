'use client';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef, useState, useCallback, useEffect } from 'react';
import { Link2, Check } from 'lucide-react';

interface Props {
  title: string;
  /** Optional override for the slug used in the anchor URL. Defaults to a kebab-case of `title`. */
  slug?: string;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export default function SectionHeading({ title, slug }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Deliberately `once: false` here (unlike the section wrappers): this
  // component only animates its own heading, not a subtree of children, so
  // re-running the 0.5s tween on a return scroll is cheap and intentional.
  const isInView = useInView(ref, { once: false, margin: '-100px' });
  const prefersReducedMotion = useReducedMotion();
  const id = slug || slugify(title);
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the "copied" checkmark timer on unmount.
  useEffect(
    () => () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  const copyAnchor = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback: just update the hash so the user sees the URL change
      window.location.hash = id;
    }
  }, [id]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={
        isInView
          ? { opacity: 1, y: 0 }
          : prefersReducedMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 20 }
      }
      transition={{
        duration: prefersReducedMotion ? 0 : 0.5,
        ease: [0.25, 0.4, 0.25, 1] as const,
      }}
      className="max-w-6xl mx-auto mb-16"
    >
      <div className="editorial-rule-double mb-4" />

      <div className="group flex items-center gap-3">
        <h2
          id={id}
          className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight uppercase text-text-primary scroll-mt-24"
        >
          {title}
        </h2>

        <button
          type="button"
          onClick={copyAnchor}
          aria-label={`Copy link to ${title} section`}
          title="Copy link to this section"
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity h-7 w-7 inline-flex items-center justify-center border border-border text-text-tertiary hover:text-accent hover:border-accent"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Link2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="editorial-rule mt-4 w-16" />
    </motion.div>
  );
}
