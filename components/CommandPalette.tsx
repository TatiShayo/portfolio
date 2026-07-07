'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  User,
  Wrench,
  Folder,
  Briefcase,
  Mail,
  Sun,
  Moon,
  FileDown,
  Terminal as TerminalIcon,
  MessageCircle,
  Star,
  Globe,
  Coffee,
  FileText,
  FileJson,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { navLinks, bio } from '@/lib/content';
import { iconMap as socialIconMap } from '@/lib/social-icons';

const GithubIcon = socialIconMap.Github;
const LinkedinIcon = socialIconMap.Linkedin;

type Action = {
  id: string;
  label: string;
  hint?: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Navigate' | 'Pages' | 'Actions' | 'Social' | 'Theme';
  perform: () => void;
};

const scrollTo = (id: string) => {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

const navIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  About: User,
  Skills: Wrench,
  Projects: Folder,
  Experience: Briefcase,
  Contact: Mail,
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  // Cmd+K / Ctrl+K to open. Esc to close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      // Defer focus until after the input is mounted
      setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [open]);

  const actions = useMemo<Action[]>(() => {
    const nav: Action[] = navLinks.map((l, i) => ({
      id: `nav-${l.name}`,
      label: `Go to ${l.name}`,
      hint: l.href,
      shortcut: String(i + 1),
      icon: navIconMap[l.name] || Folder,
      group: 'Navigate',
      perform: () => scrollTo(l.href),
    }));

    nav.push({
      id: 'nav-shell',
      label: 'Go to Interactive Shell',
      hint: '#shell',
      icon: TerminalIcon,
      group: 'Navigate',
      perform: () => scrollTo('#shell'),
    });

    const pages: Action[] = [
      {
        id: 'page-projects',
        label: 'Open all projects',
        hint: '/projects',
        icon: Folder,
        group: 'Pages',
        perform: () => router.push('/projects'),
      },
      {
        id: 'page-now',
        label: 'Open /now — current focus',
        hint: '/now',
        icon: Coffee,
        group: 'Pages',
        perform: () => router.push('/now'),
      },
      {
        id: 'page-uses',
        label: 'Open /uses — gear & tools',
        hint: '/uses',
        icon: Globe,
        group: 'Pages',
        perform: () => router.push('/uses'),
      },
      {
        id: 'page-cv',
        label: 'Open /cv — ATS-friendly resume',
        hint: '/cv',
        icon: FileText,
        group: 'Pages',
        perform: () => router.push('/cv'),
      },
      {
        id: 'page-resume-json',
        label: 'Open JSON Resume',
        hint: '/api/resume.json',
        icon: FileJson,
        group: 'Pages',
        perform: () => window.open('/api/resume.json', '_blank', 'noopener,noreferrer'),
      },
    ];

    const actionsList: Action[] = [
      {
        id: 'cv-download',
        label: 'Download CV',
        hint: 'PDF · 220 KB',
        icon: FileDown,
        group: 'Actions',
        perform: () => {
          const a = document.createElement('a');
          a.href = bio.cvUrl;
          a.download = 'TATI BARAKA SHAYO CV.pdf';
          a.click();
        },
      },
      {
        id: 'email',
        label: 'Email Tati directly',
        hint: bio.email,
        icon: Mail,
        group: 'Actions',
        perform: () => {
          window.location.href = `mailto:${bio.email}?subject=${encodeURIComponent('From your portfolio')}`;
        },
      },
      {
        id: 'whatsapp',
        label: 'Chat on WhatsApp',
        hint: bio.phone,
        icon: MessageCircle,
        group: 'Actions',
        perform: () => window.open('https://wa.me/254110018700', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'matrix',
        label: 'Surprise me',
        hint: 'enable matrix rain in the shell',
        icon: Star,
        group: 'Actions',
        perform: () => {
          scrollTo('#shell');
          // Best-effort focus on the shell's input after scroll
          setTimeout(() => {
            const input = document.querySelector<HTMLInputElement>('#shell input');
            if (input) {
              input.focus();
              input.value = 'matrix';
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }, 700);
        },
      },
    ];

    const social: Action[] = [
      {
        id: 'github',
        label: 'Open GitHub',
        hint: 'github.com/tatibaraka',
        icon: GithubIcon,
        group: 'Social',
        perform: () => window.open('https://github.com/tatibaraka', '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn',
        hint: 'linkedin.com/in/tatibaraka',
        icon: LinkedinIcon,
        group: 'Social',
        perform: () => window.open('https://linkedin.com/in/tatibaraka', '_blank', 'noopener,noreferrer'),
      },
    ];

    const themeActions: Action[] = [
      {
        id: 'theme-light',
        label: 'Switch to Light theme',
        icon: Sun,
        group: 'Theme',
        perform: () => setTheme('light'),
      },
      {
        id: 'theme-dark',
        label: 'Switch to Dark theme',
        icon: Moon,
        group: 'Theme',
        perform: () => setTheme('dark'),
      },
    ];

    // Hide the theme option that's already active
    const filteredTheme = themeActions.filter(
      (a) => !(theme === 'light' && a.id === 'theme-light') &&
             !(theme === 'dark' && a.id === 'theme-dark'),
    );

    return [...nav, ...pages, ...actionsList, ...social, ...filteredTheme];
  }, [router, setTheme, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q)) ||
        a.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  // Group results in order while preserving filter
  const grouped = useMemo(() => {
    const groups: Record<Action['group'], Action[]> = {
      Navigate: [],
      Pages: [],
      Actions: [],
      Social: [],
      Theme: [],
    };
    filtered.forEach((a) => groups[a.group].push(a));
    return groups;
  }, [filtered]);

  // Reset active index when filter changes
  useEffect(() => setActiveIdx(0), [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const action = filtered[activeIdx];
      if (action) {
        action.perform();
        setOpen(false);
      }
    }
  };

  let flatIdx = 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[9996] flex items-start justify-center pt-[12vh] px-4"
          aria-modal="true"
          role="dialog"
          aria-label="Command palette"
        >
          <div
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-text-primary/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative w-full max-w-xl bg-bg-card border-2 border-border shadow-[6px_6px_0_0_var(--color-accent)]"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="h-4 w-4 text-text-tertiary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands, navigate, switch theme…"
                className="flex-1 bg-transparent outline-none border-none text-sm text-text-primary placeholder:text-text-tertiary/60 font-sans"
                autoComplete="off"
                spellCheck={false}
                aria-label="Command query"
              />
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 border border-border text-[9px] font-mono uppercase text-text-tertiary">
                Esc
              </kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[60vh] overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-text-tertiary font-mono uppercase tracking-wider">
                  No matches. Try &quot;contact&quot;, &quot;cv&quot;, or &quot;theme&quot;.
                </div>
              ) : (
                (['Navigate', 'Pages', 'Actions', 'Social', 'Theme'] as const).map((group) => {
                  const items = grouped[group];
                  if (items.length === 0) return null;
                  return (
                    <div key={group} className="px-2 mb-1">
                      <div className="px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-text-tertiary">
                        {group}
                      </div>
                      {items.map((action) => {
                        const Icon = action.icon;
                        const isActive = flatIdx === activeIdx;
                        const myIdx = flatIdx++;
                        return (
                          <button
                            key={action.id}
                            onClick={() => {
                              action.perform();
                              setOpen(false);
                            }}
                            onMouseEnter={() => setActiveIdx(myIdx)}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors ${
                              isActive
                                ? 'bg-accent/15 text-text-primary'
                                : 'text-text-secondary hover:bg-bg-secondary'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon className="h-4 w-4 text-accent shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-bold font-sans truncate">
                                  {action.label}
                                </div>
                                {action.hint && (
                                  <div className="text-[10px] text-text-tertiary font-mono truncate">
                                    {action.hint}
                                  </div>
                                )}
                              </div>
                            </div>
                            {action.shortcut && (
                              <kbd className="font-mono text-[9px] px-1.5 py-0.5 border border-border text-text-tertiary shrink-0">
                                {action.shortcut}
                              </kbd>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-bg-secondary text-[9px] font-mono uppercase tracking-widest text-text-tertiary">
              <span>↑↓ navigate · ↵ select · esc close</span>
              <span className="text-accent">⌘K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
