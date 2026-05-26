'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import { Terminal as TerminalIcon, Shield, X, Square } from 'lucide-react';
import { bio, skills, experience } from '@/lib/content';

interface LogLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
}

const BANNER = [
  'TATI OS v1.1.0 — interactive portfolio shell',
  'Type "help" to see commands.',
];

export default function Terminal() {
  const [history, setHistory] = useState<LogLine[]>(
    BANNER.map((text) => ({ text, type: 'system' as const })),
  );
  const [inputVal, setInputVal] = useState('');
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isMatrixActive, setIsMatrixActive] = useState(false);
  const [pastInputs, setPastInputs] = useState<string[]>([]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history]);

  // Matrix rain canvas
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

  const print = (lines: LogLine[]) => setHistory((h) => [...h, ...lines]);

  const handleCommandSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = inputVal.trim();
    if (!raw) return;
    const cmd = raw.toLowerCase();
    const parts = cmd.split(/\s+/);
    const main = parts[0];

    const lines: LogLine[] = [{ text: `guest@tati:~$ ${raw}`, type: 'input' }];

    switch (main) {
      case 'help':
        lines.push({
          text:
            'Commands:\n' +
            '  about       — biography summary\n' +
            '  skills      — technical & writing expertise\n' +
            '  experience  — career history\n' +
            '  contact     — email and phone\n' +
            '  cv          — download CV (PDF)\n' +
            '  social      — social profile links\n' +
            '  whoami      — identity check\n' +
            '  date        — current Nairobi time\n' +
            '  matrix      — toggle matrix rain\n' +
            '  clear       — clear screen\n' +
            '  help        — this list',
          type: 'output',
        });
        break;
      case 'about':
        lines.push({ text: `${bio.summary}\n\nLocation: ${bio.location}`, type: 'output' });
        break;
      case 'skills': {
        const tech = skills.filter((s) => s.category === 'technical');
        const write = skills.filter((s) => s.category === 'writing');
        const soft = skills.filter((s) => s.category === 'soft');
        lines.push({
          text:
            'Technical:\n' +
            tech.map((s) => `  • ${s.name} (${s.level}%)`).join('\n') +
            '\n\nWriting & Research:\n' +
            write.map((s) => `  • ${s.name} (${s.level}%)`).join('\n') +
            '\n\nCommunication:\n' +
            soft.map((s) => `  • ${s.name} (${s.level}%)`).join('\n'),
          type: 'output',
        });
        break;
      }
      case 'experience':
        lines.push({
          text: experience
            .map((e) => `• ${e.role} — ${e.company} (${e.period})`)
            .join('\n'),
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
      case 'whoami':
        lines.push({ text: 'guest @ tati.dev', type: 'output' });
        break;
      case 'date':
        lines.push({
          text: new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }) + ' EAT',
          type: 'output',
        });
        break;
      case 'cv': {
        lines.push({ text: 'Initiating CV download…', type: 'system' });
        lines.push({ text: 'Done. Check your downloads folder.', type: 'success' });
        const link = document.createElement('a');
        link.href = bio.cvUrl;
        link.download = 'TATI BARAKA SHAYO CV.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        break;
      }
      case 'matrix':
        setIsMatrixActive((prev) => !prev);
        lines.push({
          text: isMatrixActive ? 'Matrix rain: OFF' : 'Matrix rain: ON',
          type: 'success',
        });
        break;
      case 'clear':
        setHistory([]);
        setInputVal('');
        setHistoryIdx(-1);
        return;
      case 'sudo':
        lines.push({
          text: parts[1] === 'hire' && parts[2] === 'tati'
            ? '✓ Permission granted. Email tatibaraka@gmail.com to proceed.'
            : "Permission denied. (Hint: try 'sudo hire tati')",
          type: parts[1] === 'hire' ? 'success' : 'error',
        });
        break;
      case 'echo':
        lines.push({ text: parts.slice(1).join(' '), type: 'output' });
        break;
      default:
        lines.push({
          text: `Command not found: "${main}". Type "help" for options.`,
          type: 'error',
        });
    }

    setPastInputs((p) => [...p, raw]);
    setHistoryIdx(-1);
    print(lines);
    setInputVal('');
  };

  // Up/Down for command history
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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

  return (
    <div
      onClick={focusInput}
      className="brutalist-card-sm w-full h-[380px] flex flex-col font-mono text-xs overflow-hidden"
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
          <span>tati@portfolio:~</span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-text-tertiary uppercase tracking-widest">
          <Shield className="h-3 w-3 text-accent" />
          <span>secure</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-3 overflow-y-auto relative bg-bg-primary select-text scrollbar-hide">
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
                line.type === 'input'
                  ? 'text-text-primary'
                  : line.type === 'system'
                  ? 'text-text-tertiary'
                  : line.type === 'success'
                  ? 'text-accent font-bold'
                  : line.type === 'error'
                  ? 'text-red-500'
                  : 'text-text-secondary'
              }`}
            >
              {line.text}
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>
      </div>

      {/* Input row */}
      <form
        onSubmit={handleCommandSubmit}
        className="flex items-center gap-2 px-3 py-2 border-t border-border bg-bg-primary"
      >
        <Square className="h-2 w-2 text-accent fill-accent" aria-hidden="true" />
        <span className="text-accent select-none">guest@tati:~$</span>
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent border-none outline-none text-text-primary caret-accent placeholder:text-text-tertiary/50 p-0 font-mono text-xs"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="try 'help'"
          aria-label="Terminal command input"
        />
      </form>
    </div>
  );
}
