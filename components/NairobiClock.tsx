'use client';

import { useEffect, useState } from 'react';

/**
 * Live Nairobi clock (Africa/Nairobi, EAT — no DST, always UTC+3).
 * Renders nothing until hydrated to avoid SSR/CSR text mismatch.
 */
export default function NairobiClock() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const t = new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Nairobi',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      setTime(t);
    };
    update();
    const id = setInterval(update, 30_000); // tick every 30s — minute precision is enough
    return () => clearInterval(id);
  }, []);

  if (!time) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-text-tertiary"
      title="Live time in Nairobi (East Africa Time, UTC+3)"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
      <span className="tabular-nums">{time}</span>
      <span>EAT · Nairobi</span>
    </span>
  );
}
