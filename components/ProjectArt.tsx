// Deterministic generative SVG art for projects without screenshots.
// Same slug → same art, every render, server or client. Each category gets
// its own motif; colors come from theme CSS variables so both themes work.

import type { ProjectCategory } from '@/lib/content';

// ── Seeded PRNG (xmur3 string hash → mulberry32) ───────────────────────────
function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = (h ^= h >>> 16) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 400;
const H = 140;

const ACCENT = 'var(--color-accent)';
const INK = 'var(--color-text-tertiary)';

// ── Motifs ─────────────────────────────────────────────────────────────────

/** networking — a node/edge graph */
function networkMotif(rnd: () => number) {
  const nodes = Array.from({ length: 9 }, () => ({
    x: 24 + rnd() * (W - 48),
    y: 20 + rnd() * (H - 40),
  }));
  const edges: string[] = [];
  nodes.forEach((n, i) => {
    const j = Math.floor(rnd() * nodes.length);
    if (j !== i) edges.push(`M${n.x.toFixed(1)},${n.y.toFixed(1)} L${nodes[j].x.toFixed(1)},${nodes[j].y.toFixed(1)}`);
  });
  return (
    <>
      {edges.map((d, i) => (
        <path key={i} d={d} stroke={INK} strokeWidth="1" opacity="0.35" fill="none" />
      ))}
      {nodes.map((n, i) => (
        <circle
          key={i}
          cx={n.x}
          cy={n.y}
          r={i % 3 === 0 ? 5 : 3}
          fill={i % 3 === 0 ? ACCENT : 'none'}
          stroke={i % 3 === 0 ? 'none' : INK}
          strokeWidth="1.5"
        />
      ))}
    </>
  );
}

/** research — document lines with highlighted passages */
function researchMotif(rnd: () => number) {
  const rows = Array.from({ length: 8 }, (_, i) => ({
    y: 16 + i * 15,
    w: 80 + rnd() * (W - 140),
    hl: rnd() > 0.7,
  }));
  return (
    <>
      {rows.map((r, i) => (
        <g key={i}>
          <rect x={24} y={r.y} width={r.w} height={5} fill={INK} opacity="0.3" />
          {r.hl && (
            <rect
              x={24 + rnd() * (r.w * 0.5)}
              y={r.y - 1.5}
              width={30 + rnd() * 60}
              height={8}
              fill={ACCENT}
              opacity="0.85"
            />
          )}
        </g>
      ))}
    </>
  );
}

/** support — ticket grid, some resolved (accent) */
function supportMotif(rnd: () => number) {
  const cell = 24;
  const cols = Math.floor((W - 40) / cell);
  const rows = Math.floor((H - 24) / cell);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = rnd();
      if (v < 0.35) continue;
      const x = 22 + c * cell;
      const y = 14 + r * cell;
      cells.push(
        v > 0.82 ? (
          <rect key={`${r}-${c}`} x={x} y={y} width={cell - 8} height={cell - 8} fill={ACCENT} />
        ) : (
          <rect key={`${r}-${c}`} x={x} y={y} width={cell - 8} height={cell - 8} fill="none" stroke={INK} strokeWidth="1" opacity="0.4" />
        ),
      );
    }
  }
  return <>{cells}</>;
}

/** data — bar columns */
function dataMotif(rnd: () => number) {
  const n = 14;
  const gap = (W - 48) / n;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const h = 16 + rnd() * (H - 44);
        const isAccent = rnd() > 0.72;
        return (
          <rect
            key={i}
            x={24 + i * gap}
            y={H - 14 - h}
            width={gap * 0.55}
            height={h}
            fill={isAccent ? ACCENT : 'none'}
            stroke={isAccent ? 'none' : INK}
            strokeWidth="1"
            opacity={isAccent ? 0.9 : 0.45}
          />
        );
      })}
      <line x1={20} y1={H - 14} x2={W - 20} y2={H - 14} stroke={INK} strokeWidth="1.5" opacity="0.5" />
    </>
  );
}

/** web — browser chrome + wireframe blocks */
function webMotif(rnd: () => number) {
  const blocks = Array.from({ length: 5 }, () => ({
    x: 36 + rnd() * (W - 160),
    y: 44 + rnd() * (H - 90),
    w: 40 + rnd() * 90,
    h: 14 + rnd() * 30,
    accent: rnd() > 0.6,
  }));
  return (
    <>
      <rect x={20} y={12} width={W - 40} height={H - 26} fill="none" stroke={INK} strokeWidth="1.5" opacity="0.5" />
      <line x1={20} y1={30} x2={W - 20} y2={30} stroke={INK} strokeWidth="1" opacity="0.5" />
      <circle cx={30} cy={21} r={2.5} fill={ACCENT} />
      <circle cx={39} cy={21} r={2.5} fill={INK} opacity="0.5" />
      <circle cx={48} cy={21} r={2.5} fill={INK} opacity="0.5" />
      {blocks.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          fill={b.accent ? ACCENT : 'none'}
          stroke={b.accent ? 'none' : INK}
          strokeWidth="1"
          opacity={b.accent ? 0.85 : 0.45}
        />
      ))}
    </>
  );
}

/** systems — layered memory/bus blocks with active register highlights */
function systemsMotif(rnd: () => number) {
  const lanes = 5;
  const laneH = (H - 32) / lanes;
  return (
    <>
      {Array.from({ length: lanes }, (_, r) => {
        const y = 16 + r * laneH;
        const segments = 3 + Math.floor(rnd() * 3);
        let x = 22;
        return (
          <g key={r}>
            <line x1={20} y1={y + laneH * 0.45} x2={W - 20} y2={y + laneH * 0.45} stroke={INK} strokeWidth="0.75" opacity="0.25" />
            {Array.from({ length: segments }, (_, s) => {
              const w = 28 + rnd() * 68;
              const gap = 10 + rnd() * 18;
              const rectX = x;
              x += w + gap;
              if (rectX + w > W - 20) return null;
              const isAccent = rnd() > 0.72;
              return (
                <rect
                  key={s}
                  x={rectX}
                  y={y + 2}
                  width={w}
                  height={laneH - 8}
                  fill={isAccent ? ACCENT : 'var(--color-bg-card)'}
                  stroke={isAccent ? 'none' : INK}
                  strokeWidth="1.2"
                  opacity={isAccent ? 0.9 : 0.65}
                />
              );
            })}
          </g>
        );
      })}
    </>
  );
}

/** ai — structured attention lattice */
function aiMotif(rnd: () => number) {
  const cols = 6;
  const rows = 4;
  const dx = (W - 72) / (cols - 1);
  const dy = (H - 44) / (rows - 1);
  const pts: { x: number; y: number; hot: boolean }[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      pts.push({
        x: 36 + c * dx,
        y: 22 + r * dy,
        hot: rnd() > 0.74,
      });
    }
  }
  const links: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (Math.abs(pts[i].x - pts[j].x) <= dx + 1 && rnd() > 0.68) {
        links.push(`M${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} L${pts[j].x.toFixed(1)},${pts[j].y.toFixed(1)}`);
      }
    }
  }
  return (
    <>
      {links.map((d, i) => (
        <path key={i} d={d} stroke={INK} strokeWidth="0.9" opacity="0.3" fill="none" />
      ))}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.hot ? 4.5 : 2.5}
          fill={p.hot ? ACCENT : 'none'}
          stroke={p.hot ? 'none' : INK}
          strokeWidth="1.3"
        />
      ))}
    </>
  );
}

const MOTIFS: Record<ProjectCategory, (rnd: () => number) => React.ReactNode> = {
  networking: networkMotif,
  research: researchMotif,
  support: supportMotif,
  data: dataMotif,
  web: webMotif,
  systems: systemsMotif,
  ai: aiMotif,
};

interface ProjectArtProps {
  seed: string;
  category: ProjectCategory;
  className?: string;
}

export default function ProjectArt({ seed, category, className = '' }: ProjectArtProps) {
  const rnd = seededRandom(seed);
  const motif = (MOTIFS[category] || researchMotif)(rnd);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Abstract generative artwork for ${seed}`}
      className={`block w-full h-auto ${className}`}
      preserveAspectRatio="xMidYMid slice"
    >
      {motif}
    </svg>
  );
}
