'use client';

import { useState, useEffect, useRef, useCallback, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Terminal as TerminalIcon, Shield, Square } from 'lucide-react';
import { useTheme } from 'next-themes';
import { bio, skills, experience, projects, education } from '@/lib/content';
import { TERMINAL_RUN_EVENT, takeTerminalCommand } from '@/lib/terminal-bus';

interface LogLine {
  id: number;
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
}

/** Discriminated result so "clear the screen" isn't smuggled through as text. */
export interface CommandResult {
  clear?: boolean;
  lines: LogLine[];
}

const HISTORY_KEY = 'tati-terminal-history-v1';
const HISTORY_MAX = 50;
/** Cap on rendered log lines — the on-screen buffer is append-only, so it must
 *  be trimmed or a long session grows the DOM without bound. */
const LOG_MAX = 400;
const TERM_THEME_KEY = 'tati-terminal-theme-v1';

// ── Retro terminal color themes (term-theme command) ──────────────────────
// 'default' follows the site theme; the rest are classic phosphor palettes.
const TERM_THEMES: Record<string, { bg: string; fg: string; dim: string }> = {
  amber: { bg: '#0a0a0a', fg: '#ffb000', dim: '#8a6200' },
  green: { bg: '#0a0a0a', fg: '#33ff66', dim: '#1a8a3a' },
  white: { bg: '#0a0a0a', fg: '#f0f0f0', dim: '#8a8a8a' },
};

const TERM_THEME_NAMES = ['default', ...Object.keys(TERM_THEMES)];

/** Own-property check — never let `term-theme toString` resolve via Object.prototype. */
function isTermTheme(arg: string): arg is 'default' | keyof typeof TERM_THEMES {
  return arg === 'default' || Object.hasOwn(TERM_THEMES, arg);
}

/** Own-property check for the fake filesystem, same prototype hazard as above. */
function readFsFile(name: string): string | undefined {
  return Object.hasOwn(FS, name) ? FS[name] : undefined;
}

/** Best-effort browser name + version from navigator.userAgent. */
function detectBrowser(): string {
  const ua = navigator.userAgent;
  const m = ua.match(/(Edg|OPR|Firefox|Chrome|Safari)\/([\d.]+)/);
  if (!m) return 'unknown';
  const name = m[1] === 'Edg' ? 'Edge' : m[1] === 'OPR' ? 'Opera' : m[1];
  return `${name} ${m[2].split('.').slice(0, 2).join('.')}`;
}

/**
 * Parse a line-count argument for head/tail.
 * Handles `-n N`, bare `-N`, and a positional N. Anything unparseable or
 * negative falls back to the default rather than silently becoming 10.
 */
function parseLineCount(parts: string[], fallback = 10): number {
  const dashIdx = parts.indexOf('-n');
  let raw: string | undefined;
  if (dashIdx >= 0) {
    raw = parts[dashIdx + 1];
  } else if (parts[1] && /^-\d+$/.test(parts[1])) {
    raw = parts[1].slice(1);
  } else if (parts[1] !== undefined && !parts[1].startsWith('-')) {
    raw = parts[1];
  }
  const n = raw === undefined ? fallback : Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

// ── Pipe filters: cmd | grep x | head -n 3 | wc -l ────────────────────────
function applyPipeFilter(text: string, segment: string): string | null {
  const parts = segment.trim().split(/\s+/);
  const cmd = parts[0]?.toLowerCase();
  const lines = text.split('\n');

  switch (cmd) {
    case 'grep': {
      const flagI = parts.includes('-i');
      const pattern = parts.filter((p, i) => i > 0 && p !== '-i').join(' ');
      if (!pattern) return 'grep: missing pattern';
      const needle = flagI ? pattern.toLowerCase() : pattern;
      return lines
        .filter((l) => (flagI ? l.toLowerCase() : l).includes(needle))
        .join('\n');
    }
    case 'head': {
      return lines.slice(0, parseLineCount(parts)).join('\n');
    }
    case 'tail': {
      const n = parseLineCount(parts);
      return (n === 0 ? [] : lines.slice(-n)).join('\n');
    }
    case 'wc': {
      // POSIX `wc -l` counts newline characters, so text without a trailing
      // newline yields 0 — not `split('\n').length`, which is always ≥ 1.
      if (parts.includes('-l')) return String(text ? lines.length - 1 : 0);
      const words = text.split(/\s+/).filter(Boolean).length;
      return `${lines.length} lines · ${words} words · ${text.length} chars`;
    }
    default:
      return null; // unknown filter
  }
}

// ── cowsay: word-wrapped speech bubble + classic cow ───────────────────────
function cowsay(text: string): string {
  const words = text.split(/\s+/).filter(Boolean);
  const width = 38;
  const rows: string[] = [];
  let cur = '';
  words.forEach((w) => {
    if ((cur + ' ' + w).trim().length > width) {
      rows.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  });
  if (cur) rows.push(cur);
  const max = Math.max(...rows.map((r) => r.length));
  const top = ' ' + '_'.repeat(max + 2);
  const bottom = ' ' + '-'.repeat(max + 2);
  const body = rows
    .map((r, i) => {
      const pad = r.padEnd(max);
      if (rows.length === 1) return `< ${pad} >`;
      if (i === 0) return `/ ${pad} \\`;
      if (i === rows.length - 1) return `\\ ${pad} /`;
      return `| ${pad} |`;
    })
    .join('\n');
  return `${top}\n${body}\n${bottom}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`;
}

const TOP_OUTPUT = `  PID  COMMAND              %CPU  %MEM
    1  tati-os              12.0   4.2
   42  coffee-daemon        73.1   9.8
  101  learning.exe         64.5  22.0
  256  ccna-refresher        8.8   6.1
  404  imposter-syndrome     0.0   0.0  (killed)
  512  research-writer      21.4  11.3
  777  problem-solver       33.7   8.4
 1024  hire-tati-listener    1.2   0.4  LISTENING :4254`;

// ── Static fake filesystem for ls/cat/tree ────────────────────────────────
const FS: Record<string, string> = {
  'about.txt': `${bio.name}\n${bio.tagline}\n\n${bio.summary}\n\nLocation: ${bio.location}`,
  'resume.txt':
    'Resume → /TATI BARAKA SHAYO CV.pdf\nUse the "cv" command to download it.',
  'contact.txt':
    `Email:    ${bio.email}\nPhone:    ${bio.phone}\nLocation: ${bio.location}\nLinkedIn: linkedin.com/in/tatibaraka\nGitHub:   github.com/TatiShayo`,
  'projects.txt':
    projects.map((p, i) => `${String(i + 1).padStart(2, '0')}. ${p.title} — ${p.tagline}`).join('\n'),
};

const FS_TREE = `~/
├── about.txt
├── resume.txt
├── contact.txt
├── projects.txt
├── /projects/
│   ${projects.map((p) => `├── ${p.slug}.md`).join('\n│   ')}
└── /sections/
    ├── #hero
    ├── #about
    ├── #skills
    ├── #projects
    ├── #experience
    └── #contact`;

const BANNER = `
████████╗ █████╗ ████████╗██╗
╚══██╔══╝██╔══██╗╚══██╔══╝██║
   ██║   ███████║   ██║   ██║
   ██║   ██╔══██║   ██║   ██║
   ██║   ██║  ██║   ██║   ██║
   ╚═╝   ╚═╝  ╚═╝   ╚═╝   ╚═╝
   IT Professional · Nairobi
`;

const JOKES = [
  'There are 10 kinds of people in this world — those who understand binary, and those who don\'t.',
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'There\'s no place like 127.0.0.1.',
  'I would tell you a UDP joke but you might not get it.',
  'The best part of TCP jokes is I keep telling them until you get them.',
  'Why did the developer go broke? Because he used up all his cache.',
  'A SQL query walks into a bar, sees two tables and asks: "May I join you?"',
];

const QUOTES = [
  '"Programs must be written for people to read, and only incidentally for machines to execute." — Abelson & Sussman',
  '"Make it work, make it right, make it fast." — Kent Beck',
  '"Simplicity is prerequisite for reliability." — Edsger Dijkstra',
  '"The only way to learn a new programming language is by writing programs in it." — Brian Kernighan',
  '"Documentation is a love letter that you write to your future self." — Damian Conway',
];

// ── All commands, with help/synopsis used by `help` and `man` ─────────────
type CommandSpec = {
  name: string;
  synopsis: string;
  group: 'info' | 'nav' | 'fs' | 'fun' | 'system';
};

const COMMANDS: CommandSpec[] = [
  { name: 'help', synopsis: 'list available commands', group: 'system' },
  { name: 'man', synopsis: 'man <cmd> — show help for a specific command', group: 'system' },
  { name: 'clear', synopsis: 'clear the screen', group: 'system' },
  { name: 'history', synopsis: 'show command history', group: 'system' },
  { name: 'banner', synopsis: 'show ASCII banner', group: 'system' },
  { name: 'motd', synopsis: 'alias for banner — message of the day', group: 'system' },
  { name: 'neofetch', synopsis: 'print system / portfolio info', group: 'system' },
  { name: 'date', synopsis: 'current Nairobi time (EAT)', group: 'system' },
  { name: 'echo', synopsis: 'echo <text> — print what you type', group: 'system' },
  { name: 'theme', synopsis: 'theme [light|dark|system|toggle] — switch theme', group: 'system' },
  { name: 'term-theme', synopsis: 'term-theme <default|amber|green|white> — retro shell colors', group: 'system' },

  { name: 'about', synopsis: 'biography summary', group: 'info' },
  { name: 'whoami', synopsis: 'identity check', group: 'info' },
  { name: 'whois', synopsis: 'whois tati — extended bio', group: 'info' },
  { name: 'skills', synopsis: 'technical, writing, and soft skills', group: 'info' },
  { name: 'experience', synopsis: 'career history', group: 'info' },
  { name: 'education', synopsis: 'degrees and certifications', group: 'info' },
  { name: 'contact', synopsis: 'email, phone, location', group: 'info' },
  { name: 'social', synopsis: 'social profile links', group: 'info' },
  { name: 'cv', synopsis: 'download CV (PDF)', group: 'info' },

  { name: 'nav', synopsis: 'nav — list page sections', group: 'nav' },
  { name: 'open', synopsis: 'open <section|page> — scroll to or navigate', group: 'nav' },
  { name: 'goto', synopsis: 'alias for open', group: 'nav' },

  { name: 'ls', synopsis: 'list files', group: 'fs' },
  { name: 'pwd', synopsis: 'print working directory', group: 'fs' },
  { name: 'cat', synopsis: 'cat <file> — read a file', group: 'fs' },
  { name: 'tree', synopsis: 'show directory tree', group: 'fs' },

  { name: 'matrix', synopsis: 'toggle matrix rain', group: 'fun' },
  { name: 'joke', synopsis: 'random tech joke', group: 'fun' },
  { name: 'fortune', synopsis: 'random programming wisdom', group: 'fun' },
  { name: 'quote', synopsis: 'alias for fortune', group: 'fun' },
  { name: 'weather', synopsis: 'weather in Nairobi (best-effort)', group: 'fun' },
  { name: 'sudo', synopsis: 'try `sudo hire tati`', group: 'fun' },
  { name: 'cowsay', synopsis: 'cowsay <text> — a cow says it', group: 'fun' },
  { name: 'top', synopsis: 'show running processes', group: 'fun' },
  { name: 'vim', synopsis: 'open the editor (good luck exiting)', group: 'fun' },
  { name: 'nano', synopsis: 'alias for vim — same gag, fewer keystrokes', group: 'fun' },
  { name: 'emacs', synopsis: 'alias for vim — for completionists', group: 'fun' },
];

const COMMAND_NAMES = COMMANDS.map((c) => c.name);

const SECTIONS = [
  { name: 'hero', selector: '#hero' },
  { name: 'about', selector: '#about' },
  { name: 'skills', selector: '#skills' },
  { name: 'projects', selector: '#projects' },
  { name: 'experience', selector: '#experience' },
  { name: 'shell', selector: '#shell' },
  { name: 'testimonials', selector: '#testimonials' },
  { name: 'contact', selector: '#contact' },
];

const PAGES = ['/', '/projects', '/now', '/uses', '/cv'];

export default function Terminal() {
  const [history, setHistory] = useState<LogLine[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [pastInputs, setPastInputs] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isMatrixActive, setIsMatrixActive] = useState(false);
  const [booted, setBooted] = useState(false);
  const [termTheme, setTermTheme] = useState<string>('default');

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logIdRef = useRef(0);
  const { setTheme, resolvedTheme } = useTheme();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const makeLine = useCallback((text: string, type: LogLine['type']): LogLine => {
    logIdRef.current += 1;
    return { id: logIdRef.current, text, type };
  }, []);

  // ── Boot sequence + restore persistent input history ──────────────────
  useEffect(() => {
    // Restore persistent input history. localStorage can be unavailable
    // (private mode, blocked cookies) or hold tampered data — validate the
    // shape before trusting it, or ArrowUp starts printing individual chars.
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setPastInputs(parsed.filter((v): v is string => typeof v === 'string').slice(-HISTORY_MAX));
        }
      }
      const savedTheme = localStorage.getItem(TERM_THEME_KEY);
      if (savedTheme && isTermTheme(savedTheme)) {
        setTermTheme(savedTheme);
      }
    } catch { /* ignore quota / parse / availability errors */ }

    // Boot lines, slowly typed
    const bootLines: { text: string; type: LogLine['type']; delay: number }[] = [
      { text: '[ok] Initializing Tati OS v2.0.0', type: 'system', delay: 80 },
      { text: '[ok] Loading bio module...', type: 'system', delay: 120 },
      { text: '[ok] Loading skills, projects, experience...', type: 'system', delay: 140 },
      { text: '[ok] Secure connection established', type: 'success', delay: 180 },
      { text: '', type: 'output', delay: 100 },
      { text: 'Welcome — type `help` to see commands, or `banner` for a logo.', type: 'output', delay: 0 },
    ];

    const timers: ReturnType<typeof setTimeout>[] = [];
    let acc = 0;
    bootLines.forEach((line) => {
      acc += line.delay;
      timers.push(
        setTimeout(() => {
          setHistory((h) => [...h, makeLine(line.text, line.type)].slice(-LOG_MAX));
        }, acc),
      );
    });
    timers.push(setTimeout(() => setBooted(true), acc + 50));

    return () => timers.forEach(clearTimeout);
    // makeLine is a stable useCallback([]) — safe to omit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll — only the terminal's own scroll container.
  // `scrollIntoView` scrolls EVERY scrollable ancestor, which was dragging the
  // whole page down to the shell on boot and on every command.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [history]);

  // Matrix rain effect — never auto-runs for users who ask for less motion.
  useEffect(() => {
    if (!isMatrixActive || prefersReducedMotion || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fontSize = 14;
    let drops: number[] = [];

    // Resize for both the CSS box and the device pixel ratio — setting
    // canvas.width in CSS pixels left the rain blurry on HiDPI screens.
    // `drops` must be rebuilt to match the new column count, otherwise the
    // rain runs out of sync after any window resize.
    const scale = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement?.clientWidth || 500;
      const cssH = canvas.parentElement?.clientHeight || 300;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = Array.from({ length: Math.ceil(cssW / fontSize) }, () => 1);
    };
    scale();
    window.addEventListener('resize', scale);

    const chars =
      'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF'.split('');

    const draw = () => {
      const cssW = canvas.parentElement?.clientWidth || 500;
      const cssH = canvas.parentElement?.clientHeight || 300;
      ctx.fillStyle = 'rgba(12, 12, 12, 0.06)';
      ctx.fillRect(0, 0, cssW, cssH);
      ctx.fillStyle = '#34d399';
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > cssH && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', scale);
    };
  }, [isMatrixActive]);

  const focusInput = () => inputRef.current?.focus();

  /** Append rendered lines, trimming the on-screen buffer to LOG_MAX. */
  const append = useCallback((lines: LogLine[]) => {
    setHistory((h) => [...h, ...lines].slice(-LOG_MAX));
  }, []);

  // ── Help renderer ─────────────────────────────────────────────────────
  const renderHelp = useCallback((): string => {
    const groups: Record<CommandSpec['group'], string[]> = {
      info: [], nav: [], fs: [], fun: [], system: [],
    };
    COMMANDS.forEach((c) => {
      groups[c.group].push(`  ${c.name.padEnd(12)} ${c.synopsis}`);
    });
    const labels: Record<CommandSpec['group'], string> = {
      info: 'INFO',
      nav: 'NAVIGATION',
      fs: 'FILESYSTEM',
      fun: 'FUN',
      system: 'SYSTEM',
    };
    return (
      ['info', 'nav', 'fs', 'fun', 'system'] as CommandSpec['group'][]
    )
      .map((g) => `${labels[g]}\n${groups[g].join('\n')}`)
      .join('\n\n') +
      '\n\nPIPES\n  cmd | grep [-i] <pat> | head [-n N] | tail [-n N] | wc [-l]\n  e.g. `skills | grep -i network`';
  }, []);

  // ── Neofetch renderer ─────────────────────────────────────────────────
  const renderNeofetch = useCallback((): string => {
    const yearsActive = new Date().getFullYear() - 2021;
    const ascii = [
      '       _____      ',
      '      |_   _|     ',
      '        | |       ',
      '        | |       ',
      '        |_|       ',
      '                  ',
    ];
    const info = [
      `${bio.name}`,
      '─────────────────────',
      `OS:        ${typeof navigator !== 'undefined' ? navigator.platform : 'unknown'}`,
      // The UA string's *last* token is a version number, not a browser name —
      // parse a known token instead so the label matches what's printed.
      `Browser:   ${typeof navigator !== 'undefined' ? detectBrowser() : 'unknown'}`,
      `Theme:     ${resolvedTheme}`,
      `Location:  Nairobi, KE (EAT, UTC+3)`,
      `Role:      ${bio.tagline}`,
      `Education: BIT (KCAU) · B.Sc. IT (JKUAT)`,
      `Cert:      Cisco CCNA I-III`,
      `Active:    ${yearsActive}+ years`,
      `Status:    Open to work`,
    ];
    const lines: string[] = [];
    const maxLen = Math.max(ascii.length, info.length);
    for (let i = 0; i < maxLen; i++) {
      lines.push(`${(ascii[i] || '                  ')} ${info[i] || ''}`);
    }
    return lines.join('\n');
  }, [resolvedTheme]);

  // ── Tab autocomplete ──────────────────────────────────────────────────
  const handleTab = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Shift+Tab must always move focus out of the input. Intercepting it made
    // the terminal a keyboard trap (WCAG 2.1.2) — there was no way to leave.
    if (e.shiftKey) return;

    const parts = inputVal.split(' ');
    const first = parts[0].toLowerCase();

    if (parts.length === 1) {
      const matches = COMMAND_NAMES.filter((c) => c.startsWith(first));
      if (matches.length === 1) {
        e.preventDefault();
        setInputVal(matches[0] + ' ');
      } else if (matches.length > 1) {
        // Only swallow the key when there is actually something to show.
        e.preventDefault();
        append([
          makeLine(`guest@tati:~$ ${inputVal}`, 'input'),
          makeLine(matches.join('  '), 'output'),
        ]);
      }
      return;
    }
    // Second-arg autocomplete for `open`, `goto`, `cat`, `man`, `term-theme`, `theme`
    if (parts.length === 2) {
      let candidates: string[] | null = null;
      if (first === 'open' || first === 'goto') {
        candidates = [...SECTIONS.map((s) => s.name), ...PAGES];
      } else if (first === 'cat') {
        candidates = Object.keys(FS);
      } else if (first === 'term-theme') {
        candidates = TERM_THEME_NAMES;
      } else if (first === 'theme') {
        candidates = ['light', 'dark', 'system', 'toggle'];
      } else if (first === 'man') {
        candidates = COMMAND_NAMES;
      }
      if (!candidates) return;

      const prefix = parts[1].toLowerCase();
      const matches = candidates.filter((c) => c.toLowerCase().startsWith(prefix));
      if (matches.length === 1) {
        e.preventDefault();
        setInputVal(`${first} ${matches[0]}`);
      } else if (matches.length > 1) {
        e.preventDefault();
        append([
          makeLine(`guest@tati:~$ ${inputVal}`, 'input'),
          makeLine(matches.join('  '), 'output'),
        ]);
      }
    }
  };

  // ── Command dispatcher ─────────────────────────────────────────────────
  const runCommand = useCallback(
    (raw: string): CommandResult => {
      const lines: LogLine[] = [];
      const trimmed = raw.trim();
      if (!trimmed) return { lines };

      const parts = trimmed.split(/\s+/);
      const main = parts[0].toLowerCase();

      // Local shorthand so every case below keeps its original shape.
      const push = (text: string, type: LogLine['type']) => lines.push(makeLine(text, type));

      switch (main) {
        case 'help':
          push(renderHelp(), 'output');
          break;

        case 'man': {
          const target = parts[1]?.toLowerCase();
          if (!target) {
            push('Usage: man <command>. Try `man skills`.', 'output');
            break;
          }
          const cmd = COMMANDS.find((c) => c.name === target);
          if (!cmd) {
            push(`No manual entry for ${target}`, 'error');
          } else {
            push(`NAME\n  ${cmd.name}\n\nSYNOPSIS\n  ${cmd.synopsis}\n\nGROUP\n  ${cmd.group}`, 'output');
          }
          break;
        }

        case 'banner':
        case 'motd':
          push(BANNER, 'success');
          break;

        case 'neofetch':
          push(renderNeofetch(), 'output');
          break;

        case 'about':
          push(`${bio.summary}\n\nLocation: ${bio.location}`, 'output');
          break;

        case 'whoami':
          push('guest @ tati.dev', 'output');
          break;

        case 'whois': {
          if (parts[1] && parts[1].toLowerCase() === 'tati') {
            push(
              `Name:     ${bio.name}\n` +
              `Role:     ${bio.tagline}\n` +
              `Where:    ${bio.location}\n` +
              `Email:    ${bio.email}\n` +
              `Phone:    ${bio.phone}\n` +
              `Edu:      BIT (KCAU) · B.Sc. IT (JKUAT)\n` +
              `Cert:     Cisco CCNA I-III\n` +
              `Active:   since 2021`,
              'output',
            );
          } else {
            push('Usage: whois tati', 'output');
          }
          break;
        }

        case 'skills': {
          const tech = skills.filter((s) => s.category === 'technical');
          const write = skills.filter((s) => s.category === 'writing');
          const soft = skills.filter((s) => s.category === 'soft');
          push(
            'TECHNICAL:\n' +
            tech.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n') +
            '\n\nWRITING & RESEARCH:\n' +
            write.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n') +
            '\n\nCOMMUNICATION:\n' +
            soft.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n'),
            'output',
          );
          break;
        }

        case 'experience':
          push(experience.map((e) => `• ${e.role}\n  ${e.company} — ${e.period}\n  ${e.location}`).join('\n\n'), 'output');
          break;

        case 'education':
          push(education.map((e) => `• ${e.course}\n  ${e.institution} (${e.period})${e.details ? '\n  ' + e.details : ''}`).join('\n\n'), 'output');
          break;

        case 'contact':
          push(`Email: ${bio.email}\nPhone: ${bio.phone}\nLocation: ${bio.location}`, 'output');
          break;

        case 'social':
          push(
            'LinkedIn: https://linkedin.com/in/tatibaraka\n' +
            'GitHub:   https://github.com/TatiShayo\n' +
            'WhatsApp: https://wa.me/254110018700',
            'output',
          );
          break;

        case 'date':
          push(new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }) + ' EAT', 'output');
          break;

        case 'echo':
          push(parts.slice(1).join(' ') || '', 'output');
          break;

        case 'history':
          push(
            pastInputs.length
              ? pastInputs.map((c, i) => `  ${String(i + 1).padStart(3, ' ')}  ${c}`).join('\n')
              : '(empty)',
            'output',
          );
          break;

        case 'cv':
          push('Initiating CV download…', 'system');
          push('Done. Check your downloads folder.', 'success');
          {
            const link = document.createElement('a');
            link.href = bio.cvUrl;
            link.download = 'TATI BARAKA SHAYO CV.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          break;

        case 'matrix':
          setIsMatrixActive((prev) => !prev);
          push(isMatrixActive ? 'Matrix rain: OFF' : 'Matrix rain: ON', 'success');
          break;
        case 'joke':
          push(JOKES[Math.floor(Math.random() * JOKES.length)], 'output');
          break;

        case 'fortune':
        case 'quote':
          push(QUOTES[Math.floor(Math.random() * QUOTES.length)], 'output');
          break;

        case 'weather':
          // Best-effort static — no live API to avoid CSP changes
          push(
            'Nairobi · current season (May): cool & dry\n' +
            'Typical: 11–24°C · light clouds · low humidity\n' +
            'For live forecast: https://weather.gov.ke',
            'output',
          );
          break;

        case 'theme': {
          const arg = parts[1]?.toLowerCase();
          if (!arg || arg === 'toggle') {
            const next = resolvedTheme === 'dark' ? 'light' : 'dark';
            setTheme(next);
            push(`Theme → ${next}`, 'success');
          } else if (arg === 'light' || arg === 'dark' || arg === 'system') {
            setTheme(arg);
            push(`Theme → ${arg}`, 'success');
          } else {
            push('Usage: theme [light|dark|system|toggle]', 'error');
          }
          break;
        }

        case 'term-theme': {
          const arg = parts[1]?.toLowerCase();
          if (arg && isTermTheme(arg)) {
            setTermTheme(arg);
            try { localStorage.setItem(TERM_THEME_KEY, arg); } catch { /* ignore */ }
            push(`Terminal theme → ${arg}`, 'success');
          } else {
            push(`Usage: term-theme <${TERM_THEME_NAMES.join('|')}>`, 'error');
          }
          break;
        }

        case 'cowsay': {
          const msg = parts.slice(1).join(' ') || 'Moo. Try: cowsay hire tati';
          push(cowsay(msg), 'output');
          break;
        }

        case 'top':
          push(TOP_OUTPUT, 'output');
          break;

        case 'vim':
        case 'nano':
        case 'emacs': {
          const file = parts[1] || 'untitled.txt';
          push(
            `Opening ${file} in ${main}...\n` +
            'E37: No write since last change\n' +
            'E162: This is a portfolio, not a real editor.\n' +
            ":q!  ← that's how you'd leave. You're already out. You're welcome.",
            'output',
          );
          break;
        }

        case 'ls':
          push(Object.keys(FS).join('  ') + '  /projects/  /sections/', 'output');
          break;

        case 'pwd':
          push('/home/guest', 'output');
          break;

        case 'cat': {
          const file = parts[1];
          if (!file) {
            push('Usage: cat <file>. Try `ls` to list.', 'output');
          } else {
            const contents = readFsFile(file);
            if (contents === undefined) {
              push(`cat: ${file}: No such file`, 'error');
            } else {
              push(contents, 'output');
            }
          }
          break;
        }

        case 'tree':
          push(FS_TREE, 'output');
          break;

        case 'nav':
          push(
            'SECTIONS:\n' +
            SECTIONS.map((s) => `  ${s.name.padEnd(14)} ${s.selector}`).join('\n') +
            '\n\nPAGES:\n' +
            PAGES.map((p) => `  ${p}`).join('\n') +
            '\n\nUse: open <section|page>',
            'output',
          );
          break;

        case 'open':
        case 'goto': {
          const target = parts[1];
          if (!target) {
            push('Usage: open <section|page>', 'output');
            break;
          }
          const section = SECTIONS.find((s) => s.name === target.toLowerCase());
          if (section) {
            const el = document.querySelector(section.selector);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
              push(`→ ${section.selector}`, 'success');
            } else {
              push(`Section not found on this page: ${target}`, 'error');
            }
            break;
          }
          // Accept both `open cv` and `open /cv`. The old `PAGES.includes(target)`
          // branch was unreachable — every PAGES entry starts with '/'.
          const page = target.startsWith('/') ? target : `/${target}`;
          if (PAGES.includes(page)) {
            // router.push keeps SPA navigation instead of a full document load.
            router.push(page);
            push(`Navigating to ${page}…`, 'success');
            break;
          }
          push(`Unknown target: ${target}. Try \`nav\`.`, 'error');
          break;
        }

        case 'sudo':
          if (parts[1] === 'hire' && parts[2] === 'tati') {
            push('✓ Permission granted.\nNext step → email tatibaraka@gmail.com', 'success');
          } else if (parts[1] === 'rm' && parts[2] === '-rf' && (parts[3] === '/' || parts[3] === '/*')) {
            push('[Sentinel] Hard NO. Try `sudo hire tati` instead.', 'error');
          } else {
            push("Permission denied. (Hint: try 'sudo hire tati')", 'error');
          }
          break;

        case 'clear':
          // Structured signal — never a magic string in the output payload.
          return { clear: true, lines: [] };

        default:
          // Helpful "did you mean..." suggestion
          {
            const close = COMMAND_NAMES.find((c) => c.startsWith(main.slice(0, 2)));
            const hint = close ? ` Did you mean \`${close}\`?` : ' Type `help` for options.';
            push(`Command not found: "${main}".${hint}`, 'error');
          }
      }
      return { lines };
    },
    [renderHelp, renderNeofetch, isMatrixActive, pastInputs, resolvedTheme, setTheme, router, makeLine],
  );

  // ── Submit handler ────────────────────────────────────────────────────
  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    execute(inputVal.trim());
  };

  const execute = (raw: string) => {
    if (!raw) return;

    // Pipes: run the first command, then filter its output through
    // grep/head/tail/wc segments, e.g. `skills | grep -i network | wc -l`.
    //
    // Model a real shell: only stdout flows down the pipe. Errors go to stderr
    // and are printed alongside, so `cat missing.txt | wc -l` shows "0" AND
    // the reason the file couldn't be read, instead of silently dropping the
    // error and reporting a bare count.
    let result: CommandResult = { lines: [] };
    if (raw.includes('|')) {
      const segments = raw.split('|').map((s) => s.trim()).filter(Boolean);
      const head = runCommand(segments[0]);
      if (head.clear) {
        result = head;
      } else {
        const errors = head.lines.filter((l) => l.type === 'error');
        const stdout = head.lines.filter((l) => l.type !== 'error').map((l) => l.text).join('\n');

        let text = stdout;
        let failed = false;
        for (const seg of segments.slice(1)) {
          const filtered = applyPipeFilter(text, seg);
          if (filtered === null) {
            errors.push(
              makeLine(
                `Unknown pipe filter: "${seg.split(/\s+/)[0]}". Supported: grep, head, tail, wc.`,
                'error',
              ),
            );
            failed = true;
            break;
          }
          text = filtered;
        }

        const lines = [...errors];
        // A filter that legitimately produces no output prints nothing, exactly
        // like a real shell. Only surface "(no matches)" when the *first*
        // command itself produced nothing and there is no error to explain it.
        if (!failed) {
          if (text) lines.push(makeLine(text, 'output'));
          else if (errors.length === 0 && !stdout) lines.push(makeLine('(no matches)', 'output'));
        }
        result = { lines };
      }
    } else {
      result = runCommand(raw);
    }

    // `clear` short-circuits, but is still recorded in history so ↑ can recall it.
    if (result.clear) {
      setHistory([]);
      setInputVal('');
      setHistoryIdx(-1);
      setPastInputs((prev) => [...prev, raw].slice(-HISTORY_MAX));
      return;
    }

    append([makeLine(`guest@tati:~$ ${raw}`, 'input'), ...result.lines]);

    // Persistent history (max N) — the updater is pure, persistence is a side
    // effect driven by the state change below (React StrictMode double-invokes
    // updaters, which used to write localStorage twice per command).
    setPastInputs((prev) => [...prev, raw].slice(-HISTORY_MAX));
    setHistoryIdx(-1);
    setInputVal('');
  };

  // Commands requested from elsewhere on the site (command palette). The ref
  // keeps the listener calling the latest `execute` without re-subscribing.
  const executeRef = useRef(execute);
  executeRef.current = execute;
  useEffect(() => {
    if (!booted) return;
    const runRequested = () => {
      const command = takeTerminalCommand();
      if (command) executeRef.current(command);
    };
    runRequested();
    window.addEventListener(TERMINAL_RUN_EVENT, runRequested);
    return () => window.removeEventListener(TERMINAL_RUN_EVENT, runRequested);
  }, [booted]);

  // Persist input history whenever it changes — single write site.
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(pastInputs));
    } catch { /* ignore quota / availability errors */ }
  }, [pastInputs]);

  // ── Up/Down history + Tab autocomplete + Ctrl+L ───────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      handleTab(e);
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setHistory([]);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (pastInputs.length === 0) return;
      const next = historyIdx < 0 ? pastInputs.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(next);
      setInputVal(pastInputs[next] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx < 0) return;
      const next = historyIdx + 1;
      if (next >= pastInputs.length) {
        setHistoryIdx(-1);
        setInputVal('');
      } else {
        setHistoryIdx(next);
        setInputVal(pastInputs[next]);
      }
    }
  };

  const retro = termTheme !== 'default' ? TERM_THEMES[termTheme] : null;

  return (
    <div
      onClick={focusInput}
      className="brutalist-card-sm w-full h-[460px] flex flex-col font-mono text-xs overflow-hidden"
    >
      {/* Title bar */}
      <div className="bg-bg-secondary px-3 py-2 flex items-center justify-between border-b border-border select-none">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        </div>
        <div className="flex items-center gap-1.5 text-text-secondary text-[10px] uppercase tracking-widest">
          <TerminalIcon className="h-3 w-3" />
          <span>tati@portfolio:~ — {COMMANDS.length} cmds</span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-text-tertiary uppercase tracking-widest">
          <Shield className="h-3 w-3 text-accent" />
          <span>secure</span>
        </div>
      </div>

      {/* Output region: role="log" + aria-live so a screen reader actually
          announces command results. Previously a bare div, which made the
          terminal entirely unusable non-visually. */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-atomic="false"
        aria-label="Terminal output"
        tabIndex={0}
        className="flex-1 p-3 overflow-y-auto relative bg-bg-primary select-text scrollbar-hide focus-ring"
        style={retro ? { backgroundColor: retro.bg } : undefined}
      >
        {isMatrixActive && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-40 z-0"
          />
        )}

        <div className="relative z-10 space-y-1 leading-relaxed">
          {history.map((line) => (
            <div
              key={line.id}
              className={`whitespace-pre-wrap ${
                line.type === 'success' ? 'font-bold' : ''
              } ${
                retro
                  ? ''
                  : line.type === 'input'
                  ? 'text-text-primary'
                  : line.type === 'system'
                  ? 'text-text-tertiary'
                  : line.type === 'success'
                  ? 'text-accent'
                  : line.type === 'error'
                  ? 'text-red-500'
                  : 'text-text-secondary'
              }`}
              style={
                retro
                  ? {
                      color:
                        line.type === 'error'
                          ? '#ff5555'
                          : line.type === 'system'
                          ? retro.dim
                          : retro.fg,
                    }
                  : undefined
              }
            >
              {line.text}
            </div>
          ))}
          {!booted && (
            <div className="text-accent animate-pulse">▎</div>
          )}
        </div>
      </div>

      {/* Input row */}
      <form
        onSubmit={handleCommandSubmit}
        className="flex items-center gap-2 px-3 py-2 border-t border-border bg-bg-primary"
        style={retro ? { backgroundColor: retro.bg } : undefined}
      >
        <Square className="h-2 w-2 text-accent fill-accent" aria-hidden="true" />
        <label
          htmlFor="terminal-input"
          className="text-accent select-none whitespace-nowrap"
          style={retro ? { color: retro.fg } : undefined}
        >
          guest@tati:~$
          <span className="sr-only"> Enter a command</span>
        </label>
        <input
          ref={inputRef}
          id="terminal-input"
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          style={retro ? { color: retro.fg, caretColor: retro.fg } : undefined}
          className="flex-1 min-w-0 bg-transparent border-none outline-none text-text-primary caret-accent placeholder:text-text-tertiary/50 p-0 font-mono text-xs"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="try `help`, `neofetch`, `tree`, or press Tab"
        />
        {/* Visually-hidden but keyboard/AT reachable — the form previously had
            no submit affordance at all. */}
        <button type="submit" className="sr-only">Run command</button>
      </form>
    </div>
  );
}
