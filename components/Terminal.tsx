'use client';

import { useState, useEffect, useRef, FormEvent, useCallback } from 'react';
import { Terminal as TerminalIcon, Shield, Square } from 'lucide-react';
import { useTheme } from 'next-themes';
import { bio, skills, experience, projects, education } from '@/lib/content';

interface LogLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
}

const HISTORY_KEY = 'tati-terminal-history-v1';
const HISTORY_MAX = 50;
const TERM_THEME_KEY = 'tati-terminal-theme-v1';

// ── Retro terminal color themes (term-theme command) ──────────────────────
// 'default' follows the site theme; the rest are classic phosphor palettes.
const TERM_THEMES: Record<string, { bg: string; fg: string; dim: string }> = {
  amber: { bg: '#0a0a0a', fg: '#ffb000', dim: '#8a6200' },
  green: { bg: '#0a0a0a', fg: '#33ff66', dim: '#1a8a3a' },
  white: { bg: '#0a0a0a', fg: '#f0f0f0', dim: '#8a8a8a' },
};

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
      const n = Number(parts[parts.indexOf('-n') + 1] || parts[1]) || 10;
      return lines.slice(0, n).join('\n');
    }
    case 'tail': {
      const n = Number(parts[parts.indexOf('-n') + 1] || parts[1]) || 10;
      return lines.slice(-n).join('\n');
    }
    case 'wc': {
      if (parts.includes('-l')) return String(lines.length);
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
  'about.txt': bio.summary + '\n\nLocation: ' + bio.location,
  'resume.txt':
    'Resume → /TATI BARAKA SHAYO CV.pdf\nUse the "cv" command to download it.',
  'contact.txt':
    `Email:    ${bio.email}\nPhone:    ${bio.phone}\nLocation: ${bio.location}\nLinkedIn: linkedin.com/in/tatibaraka\nGitHub:   github.com/tatibaraka`,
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
  { name: 'neofetch', synopsis: 'print system / portfolio info', group: 'system' },
  { name: 'date', synopsis: 'current Nairobi time (EAT)', group: 'system' },
  { name: 'echo', synopsis: 'echo <text> — print what you type', group: 'system' },
  { name: 'theme', synopsis: 'theme <light|dark|toggle> — switch theme', group: 'system' },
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
  { name: 'weather', synopsis: 'weather in Nairobi (best-effort)', group: 'fun' },
  { name: 'sudo', synopsis: 'try `sudo hire tati`', group: 'fun' },
  { name: 'cowsay', synopsis: 'cowsay <text> — a cow says it', group: 'fun' },
  { name: 'top', synopsis: 'show running processes', group: 'fun' },
  { name: 'vim', synopsis: 'open the editor (good luck exiting)', group: 'fun' },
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();

  // ── Boot sequence + restore persistent input history ──────────────────
  useEffect(() => {
    // Restore persistent input history
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setPastInputs(JSON.parse(raw).slice(-HISTORY_MAX));
      const savedTheme = localStorage.getItem(TERM_THEME_KEY);
      if (savedTheme && (savedTheme === 'default' || TERM_THEMES[savedTheme])) {
        setTermTheme(savedTheme);
      }
    } catch { /* ignore */ }

    // Boot lines, slowly typed
    const bootLines: { text: string; type: LogLine['type']; delay: number }[] = [
      { text: '[ok] Initializing Tati OS v2.0.0', type: 'system', delay: 80 },
      { text: '[ok] Loading bio module...', type: 'system', delay: 120 },
      { text: '[ok] Loading skills, projects, experience...', type: 'system', delay: 140 },
      { text: '[ok] Secure connection established', type: 'success', delay: 180 },
      { text: '', type: 'output', delay: 100 },
      { text: 'Welcome — type `help` to see commands, or `banner` for a logo.', type: 'output', delay: 0 },
    ];

    let cancelled = false;
    let acc = 0;
    bootLines.forEach((line) => {
      acc += line.delay;
      setTimeout(() => {
        if (cancelled) return;
        setHistory((h) => [...h, { text: line.text, type: line.type }]);
      }, acc);
    });
    setTimeout(() => {
      if (!cancelled) setBooted(true);
    }, acc + 50);

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history]);

  // Matrix rain effect
  useEffect(() => {
    if (!isMatrixActive || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = () => {
      canvas.width = canvas.parentElement?.clientWidth || 500;
      canvas.height = canvas.parentElement?.clientHeight || 300;
    };
    scale();
    window.addEventListener('resize', scale);

    const chars =
      'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF'.split('');
    const fontSize = 14;
    const columns = Math.ceil(canvas.width / fontSize);
    const drops: number[] = Array(columns).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(12, 12, 12, 0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#34d399';
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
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
  const print = useCallback((lines: LogLine[]) => setHistory((h) => [...h, ...lines]), []);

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
      `Browser:   ${typeof navigator !== 'undefined' ? navigator.userAgent.split(' ').slice(-1)[0] : 'unknown'}`,
      `Theme:     ${resolvedTheme}`,
      `Location:  Nairobi, KE (EAT, UTC+3)`,
      `Role:      ${bio.tagline}`,
      `Education: B.Sc. IT (JKUAT)`,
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
    e.preventDefault();
    const parts = inputVal.split(' ');
    const first = parts[0].toLowerCase();
    if (parts.length === 1) {
      const matches = COMMAND_NAMES.filter((c) => c.startsWith(first));
      if (matches.length === 1) {
        setInputVal(matches[0] + ' ');
      } else if (matches.length > 1) {
        print([
          { text: `guest@tati:~$ ${inputVal}`, type: 'input' },
          { text: matches.join('  '), type: 'output' },
        ]);
      }
      return;
    }
    // Second-arg autocomplete for `open`, `goto`, `cat`, `man`, `term-theme`
    if (parts.length === 2 && ['open', 'goto', 'cat', 'man', 'term-theme'].includes(first)) {
      const prefix = parts[1].toLowerCase();
      const candidates =
        first === 'open' || first === 'goto'
          ? [...SECTIONS.map((s) => s.name), ...PAGES]
          : first === 'cat'
          ? Object.keys(FS)
          : first === 'term-theme'
          ? ['default', ...Object.keys(TERM_THEMES)]
          : COMMAND_NAMES;
      const matches = candidates.filter((c) => c.toLowerCase().startsWith(prefix));
      if (matches.length === 1) {
        setInputVal(`${first} ${matches[0]}`);
      } else if (matches.length > 1) {
        print([
          { text: `guest@tati:~$ ${inputVal}`, type: 'input' },
          { text: matches.join('  '), type: 'output' },
        ]);
      }
    }
  };

  // ── Command dispatcher ─────────────────────────────────────────────────
  const runCommand = useCallback(
    (raw: string): LogLine[] => {
      const lines: LogLine[] = [];
      const trimmed = raw.trim();
      if (!trimmed) return lines;

      const parts = trimmed.split(/\s+/);
      const main = parts[0].toLowerCase();

      const help = () => { lines.push({ text: renderHelp(), type: 'output' }); };

      switch (main) {
        case 'help':
          help();
          break;

        case 'man': {
          const target = parts[1]?.toLowerCase();
          if (!target) {
            lines.push({ text: 'Usage: man <command>. Try `man skills`.', type: 'output' });
            break;
          }
          const cmd = COMMANDS.find((c) => c.name === target);
          if (!cmd) {
            lines.push({ text: `No manual entry for ${target}`, type: 'error' });
          } else {
            lines.push({
              text: `NAME\n  ${cmd.name}\n\nSYNOPSIS\n  ${cmd.synopsis}\n\nGROUP\n  ${cmd.group}`,
              type: 'output',
            });
          }
          break;
        }

        case 'banner':
        case 'motd':
          lines.push({ text: BANNER, type: 'success' });
          break;

        case 'neofetch':
          lines.push({ text: renderNeofetch(), type: 'output' });
          break;

        case 'about':
          lines.push({
            text: `${bio.summary}\n\nLocation: ${bio.location}`,
            type: 'output',
          });
          break;

        case 'whoami':
          lines.push({ text: 'guest @ tati.dev', type: 'output' });
          break;

        case 'whois': {
          if (parts[1] && parts[1].toLowerCase() === 'tati') {
            lines.push({
              text:
                `Name:     ${bio.name}\n` +
                `Role:     ${bio.tagline}\n` +
                `Where:    ${bio.location}\n` +
                `Email:    ${bio.email}\n` +
                `Phone:    ${bio.phone}\n` +
                `Edu:      B.Sc. IT (JKUAT, ongoing)\n` +
                `Cert:     Cisco CCNA I-III\n` +
                `Active:   since 2021`,
              type: 'output',
            });
          } else {
            lines.push({ text: 'Usage: whois tati', type: 'output' });
          }
          break;
        }

        case 'skills': {
          const tech = skills.filter((s) => s.category === 'technical');
          const write = skills.filter((s) => s.category === 'writing');
          const soft = skills.filter((s) => s.category === 'soft');
          lines.push({
            text:
              'TECHNICAL:\n' +
              tech.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n') +
              '\n\nWRITING & RESEARCH:\n' +
              write.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n') +
              '\n\nCOMMUNICATION:\n' +
              soft.map((s) => `  • ${s.name.padEnd(38)} ${s.level}%`).join('\n'),
            type: 'output',
          });
          break;
        }

        case 'experience':
          lines.push({
            text: experience.map((e) => `• ${e.role}\n  ${e.company} — ${e.period}\n  ${e.location}`).join('\n\n'),
            type: 'output',
          });
          break;

        case 'education':
          lines.push({
            text: education.map((e) => `• ${e.course}\n  ${e.institution} (${e.period})${e.details ? '\n  ' + e.details : ''}`).join('\n\n'),
            type: 'output',
          });
          break;

        case 'contact':
          lines.push({
            text: `Email: ${bio.email}\nPhone: ${bio.phone}\nLocation: ${bio.location}`,
            type: 'output',
          });
          break;

        case 'social':
          lines.push({
            text:
              'LinkedIn: https://linkedin.com/in/tatibaraka\n' +
              'GitHub:   https://github.com/tatibaraka\n' +
              'WhatsApp: https://wa.me/254110018700',
            type: 'output',
          });
          break;

        case 'date':
          lines.push({
            text: new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }) + ' EAT',
            type: 'output',
          });
          break;

        case 'echo':
          lines.push({ text: parts.slice(1).join(' ') || '', type: 'output' });
          break;

        case 'history':
          lines.push({
            text: pastInputs.length
              ? pastInputs.map((c, i) => `  ${String(i + 1).padStart(3, ' ')}  ${c}`).join('\n')
              : '(empty)',
            type: 'output',
          });
          break;

        case 'cv':
          lines.push({ text: 'Initiating CV download…', type: 'system' });
          lines.push({ text: 'Done. Check your downloads folder.', type: 'success' });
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
          lines.push({
            text: isMatrixActive ? 'Matrix rain: OFF' : 'Matrix rain: ON',
            type: 'success',
          });
          break;

        case 'joke':
          lines.push({ text: JOKES[Math.floor(Math.random() * JOKES.length)], type: 'output' });
          break;

        case 'fortune':
        case 'quote':
          lines.push({ text: QUOTES[Math.floor(Math.random() * QUOTES.length)], type: 'output' });
          break;

        case 'weather':
          // Best-effort static — no live API to avoid CSP changes
          lines.push({
            text:
              'Nairobi · current season (May): cool & dry\n' +
              'Typical: 11–24°C · light clouds · low humidity\n' +
              'For live forecast: https://weather.gov.ke',
            type: 'output',
          });
          break;

        case 'theme': {
          const arg = parts[1]?.toLowerCase();
          if (!arg || arg === 'toggle') {
            const next = resolvedTheme === 'dark' ? 'light' : 'dark';
            setTheme(next);
            lines.push({ text: `Theme → ${next}`, type: 'success' });
          } else if (arg === 'light' || arg === 'dark' || arg === 'system') {
            setTheme(arg);
            lines.push({ text: `Theme → ${arg}`, type: 'success' });
          } else {
            lines.push({ text: 'Usage: theme [light|dark|system|toggle]', type: 'error' });
          }
          break;
        }

        case 'term-theme': {
          const arg = parts[1]?.toLowerCase();
          if (arg === 'default' || (arg && TERM_THEMES[arg])) {
            setTermTheme(arg);
            try { localStorage.setItem(TERM_THEME_KEY, arg); } catch { /* ignore */ }
            lines.push({ text: `Terminal theme → ${arg}`, type: 'success' });
          } else {
            lines.push({
              text: `Usage: term-theme <default|${Object.keys(TERM_THEMES).join('|')}>`,
              type: 'error',
            });
          }
          break;
        }

        case 'cowsay': {
          const msg = parts.slice(1).join(' ') || 'Moo. Try: cowsay hire tati';
          lines.push({ text: cowsay(msg), type: 'output' });
          break;
        }

        case 'top':
          lines.push({ text: TOP_OUTPUT, type: 'output' });
          break;

        case 'vim':
        case 'nano':
        case 'emacs': {
          const file = parts[1] || 'untitled.txt';
          lines.push({
            text:
              `Opening ${file} in ${main}...\n` +
              `E37: No write since last change\n` +
              `E162: This is a portfolio, not a real editor.\n` +
              `:q!  ← that's how you'd leave. You're already out. You're welcome.`,
            type: 'output',
          });
          break;
        }

        case 'ls':
          lines.push({
            text: Object.keys(FS).join('  ') + '  /projects/  /sections/',
            type: 'output',
          });
          break;

        case 'pwd':
          lines.push({ text: '/home/guest', type: 'output' });
          break;

        case 'cat': {
          const file = parts[1];
          if (!file) {
            lines.push({ text: 'Usage: cat <file>. Try `ls` to list.', type: 'output' });
          } else if (FS[file]) {
            lines.push({ text: FS[file], type: 'output' });
          } else {
            lines.push({ text: `cat: ${file}: No such file`, type: 'error' });
          }
          break;
        }

        case 'tree':
          lines.push({ text: FS_TREE, type: 'output' });
          break;

        case 'nav':
          lines.push({
            text:
              'SECTIONS:\n' +
              SECTIONS.map((s) => `  ${s.name.padEnd(14)} ${s.selector}`).join('\n') +
              '\n\nPAGES:\n' +
              PAGES.map((p) => `  ${p}`).join('\n') +
              '\n\nUse: open <section|page>',
            type: 'output',
          });
          break;

        case 'open':
        case 'goto': {
          const target = parts[1];
          if (!target) {
            lines.push({ text: 'Usage: open <section|page>', type: 'output' });
            break;
          }
          const section = SECTIONS.find((s) => s.name === target.toLowerCase());
          if (section) {
            const el = document.querySelector(section.selector);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
              lines.push({ text: `→ ${section.selector}`, type: 'success' });
            } else {
              lines.push({ text: `Section not found on this page: ${target}`, type: 'error' });
            }
            break;
          }
          if (target.startsWith('/') || PAGES.includes(target)) {
            window.location.href = target.startsWith('/') ? target : `/${target}`;
            lines.push({ text: `Navigating to ${target}…`, type: 'success' });
            break;
          }
          lines.push({ text: `Unknown target: ${target}. Try \`nav\`.`, type: 'error' });
          break;
        }

        case 'sudo':
          if (parts[1] === 'hire' && parts[2] === 'tati') {
            lines.push({
              text: '✓ Permission granted.\nNext step → email tatibaraka@gmail.com',
              type: 'success',
            });
          } else if (parts[1] === 'rm' && parts[2] === '-rf' && (parts[3] === '/' || parts[3] === '/*')) {
            lines.push({
              text: '[Sentinel] Hard NO. Try `sudo hire tati` instead.',
              type: 'error',
            });
          } else {
            lines.push({
              text: "Permission denied. (Hint: try 'sudo hire tati')",
              type: 'error',
            });
          }
          break;

        case 'clear':
          // Special: caller handles screen clear
          return [{ text: '__CLEAR__', type: 'system' }];

        default:
          // Helpful "did you mean..." suggestion
          {
            const close = COMMAND_NAMES.find((c) => c.startsWith(main.slice(0, 2)));
            const hint = close ? ` Did you mean \`${close}\`?` : ' Type `help` for options.';
            lines.push({
              text: `Command not found: "${main}".${hint}`,
              type: 'error',
            });
          }
      }
      return lines;
    },
    [renderHelp, renderNeofetch, isMatrixActive, pastInputs, resolvedTheme, setTheme],
  );

  // ── Submit handler ────────────────────────────────────────────────────
  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = inputVal.trim();
    if (!raw) return;

    // Pipes: run the first command, then filter its output through
    // grep/head/tail/wc segments, e.g. `skills | grep -i network | wc -l`.
    let result: LogLine[];
    if (raw.includes('|')) {
      const segments = raw.split('|').map((s) => s.trim()).filter(Boolean);
      result = runCommand(segments[0]);
      if (!(result.length === 1 && result[0].text === '__CLEAR__')) {
        let text = result
          .filter((l) => l.type !== 'error')
          .map((l) => l.text)
          .join('\n');
        let failed = false;
        for (const seg of segments.slice(1)) {
          const filtered = applyPipeFilter(text, seg);
          if (filtered === null) {
            result = [{
              text: `Unknown pipe filter: "${seg.split(/\s+/)[0]}". Supported: grep, head, tail, wc.`,
              type: 'error',
            }];
            failed = true;
            break;
          }
          text = filtered;
        }
        if (!failed) {
          result = [{ text: text || '(no matches)', type: 'output' }];
        }
      }
    } else {
      result = runCommand(raw);
    }

    // `clear` short-circuits
    if (result.length === 1 && result[0].text === '__CLEAR__') {
      setHistory([]);
      setInputVal('');
      setHistoryIdx(-1);
      return;
    }

    setHistory((h) => [...h, { text: `guest@tati:~$ ${raw}`, type: 'input' }, ...result]);

    // Persistent history (max N)
    setPastInputs((p) => {
      const next = [...p, raw].slice(-HISTORY_MAX);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch { /* ignore quota errors */ }
      return next;
    });

    setHistoryIdx(-1);
    setInputVal('');
  };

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

      {/* Body — retro phosphor palette overrides the site theme when active */}
      <div
        className="flex-1 p-3 overflow-y-auto relative bg-bg-primary select-text scrollbar-hide"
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
          {history.map((line, idx) => (
            <div
              key={idx}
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
          <div ref={terminalEndRef} />
        </div>
      </div>

      {/* Input row */}
      <form
        onSubmit={handleCommandSubmit}
        className="flex items-center gap-2 px-3 py-2 border-t border-border bg-bg-primary"
        style={retro ? { backgroundColor: retro.bg } : undefined}
      >
        <Square className="h-2 w-2 text-accent fill-accent" aria-hidden="true" />
        <span
          className="text-accent select-none whitespace-nowrap"
          style={retro ? { color: retro.fg } : undefined}
        >
          guest@tati:~$
        </span>
        <input
          ref={inputRef}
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
          aria-label="Terminal command input"
        />
      </form>
    </div>
  );
}
