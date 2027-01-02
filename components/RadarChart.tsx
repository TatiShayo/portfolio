'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface RadarData {
  axis: string;
  value: number;
  fullLabel: string;
}

const radarData: RadarData[] = [
  { axis: 'Support & Systems', value: 92, fullLabel: 'IT Support & Systems (92%)' },
  { axis: 'Networking', value: 85, fullLabel: 'CCNA & Connectivity (85%)' },
  { axis: 'Tech Writing', value: 90, fullLabel: 'Technical Writing (90%)' },
  { axis: 'Research', value: 95, fullLabel: 'Information Research (95%)' },
  { axis: 'Security', value: 80, fullLabel: 'IT Security & Backup (80%)' },
  { axis: 'Collaboration', value: 88, fullLabel: 'Team Coordination (88%)' },
];

const cx = 150;
const cy = 150;
const r = 90; // maximum radius
const levels = 5; // number of rings

// Cos and Sin for each axis (6 axes)
const getCoordinates = (index: number, value: number) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 6;
  const x = cx + r * (value / 100) * Math.cos(angle);
  const y = cy + r * (value / 100) * Math.sin(angle);
  return { x, y, angle };
};

export default function RadarChart() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    // Delay animation slightly for entry effect
    const timer = setTimeout(() => setAnimateIn(true), 200);
    return () => clearTimeout(timer);
  }, []);

  // Calculate polygon points
  const points = radarData
    .map((d, i) => {
      const val = animateIn ? d.value : 0;
      const { x, y } = getCoordinates(i, val);
      return `${x},${y}`;
    })
    .join(' ');

  // Radial grid lines
  const gridRings = Array.from({ length: levels }, (_, idx) => {
    const radiusRatio = ((idx + 1) / levels) * 100;
    const ringPoints = radarData
      .map((_, i) => {
        const { x, y } = getCoordinates(i, radiusRatio);
        return `${x},${y}`;
      })
      .join(' ');
    return ringPoints;
  });

  return (
    <div className="w-full flex flex-col items-center" role="figure" aria-labelledby="radar-caption">
      {/* Screen-reader-only data table — gives a11y tooling a real reading of the radar */}
      {/* The wrapper is what gets hidden: a table ignores `width: 1px`, which
          made the home page scroll sideways on phones. */}
      <div className="sr-only">
        <table>
          <caption>Skill distribution radar — six dimensions, scored 0–100.</caption>
          <thead>
            <tr><th scope="col">Dimension</th><th scope="col">Score</th></tr>
          </thead>
          <tbody>
            {radarData.map((d) => (
              <tr key={d.axis}><th scope="row">{d.axis}</th><td>{d.value}%</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square brutalist-card p-4 bg-bg-card border-2 border-border flex items-center justify-center">
        <svg viewBox="0 0 300 300" className="w-full h-full overflow-visible select-none" role="group" aria-label="Radar chart showing skill scores">
          {/* Concentric grid rings */}
          {gridRings.map((ringPoints, idx) => (
            <polygon
              key={idx}
              points={ringPoints}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1"
              strokeOpacity={0.25}
              strokeDasharray={idx === levels - 1 ? 'none' : '3 3'}
            />
          ))}

          {/* Grid levels percent indicator */}
          {Array.from({ length: levels }, (_, idx) => {
            const val = ((idx + 1) / levels) * 100;
            const { x, y } = getCoordinates(0, val);
            return (
              <text
                key={idx}
                x={x + 4}
                y={y + 3}
                className="font-mono text-[7px] fill-text-tertiary/40 select-none pointer-events-none"
              >
                {val}%
              </text>
            );
          })}

          {/* Axis lines */}
          {radarData.map((_, i) => {
            const { x, y } = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="var(--color-border)"
                strokeWidth="1"
                strokeOpacity={0.25}
                strokeDasharray="2 2"
              />
            );
          })}

          {/* Label lines (to push labels out slightly) */}
          {radarData.map((d, i) => {
            const { x, y, angle } = getCoordinates(i, 100);
            // Label placement adjustments based on position
            const textOffset = 15;
            const textX = cx + (r + textOffset) * Math.cos(angle);
            const textY = cy + (r + textOffset) * Math.sin(angle);

            // Text alignment based on angle
            let textAnchor: 'middle' | 'start' | 'end' = 'middle';
            if (Math.cos(angle) > 0.1) textAnchor = 'start';
            else if (Math.cos(angle) < -0.1) textAnchor = 'end';

            // Vertical adjustment
            let dy = '0.35em';
            if (Math.sin(angle) > 0.8) dy = '0.8em';
            else if (Math.sin(angle) < -0.8) dy = '-0.2em';

            const isHovered = hoveredIndex === i;

            return (
              // The vertex is a real control now: focusable, activatable, and
              // it drives the same readout the mouse did — the "Hover points
              // to explore" affordance was previously mouse-only and unreachable
              // by keyboard or screen reader.
              <g
                key={d.axis}
                role="button"
                tabIndex={0}
                aria-label={`${d.axis}: ${d.fullLabel}`}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(i)}
                onBlur={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(i)}
                className="cursor-pointer"
              >
                <text
                  x={textX}
                  y={textY}
                  dy={dy}
                  textAnchor={textAnchor}
                  className={`font-mono text-[9px] uppercase tracking-wider font-bold transition-colors duration-200 pointer-events-none ${
                    isHovered ? 'fill-accent' : 'fill-text-secondary'
                  }`}
                >
                  {d.axis}
                </text>
              </g>
            );
          })}

          {/* Radar area polygon */}
          <motion.polygon
            points={points}
            fill="var(--color-accent)"
            fillOpacity={0.12}
            stroke="var(--color-accent)"
            strokeWidth="2"
            className="transition-all duration-300"
          />

          {/* Vertices/Interactive Dots */}
          {radarData.map((d, i) => {
            const val = animateIn ? d.value : 0;
            const { x, y } = getCoordinates(i, val);
            const isHovered = hoveredIndex === i;

            return (
              <g key={i}>
                {/* Larger hover target area */}
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
                
                {/* Visible dot */}
                <motion.circle
                  cx={x}
                  cy={y}
                  r={4}
                  initial={{ r: 4 }}
                  animate={{
                    r: isHovered ? 6 : 4,
                  }}
                  fill={isHovered ? 'var(--color-bg-primary)' : 'var(--color-accent)'}
                  stroke="var(--color-accent)"
                  strokeWidth={isHovered ? 3 : 1.5}
                  className="pointer-events-none transition-all"
                />
              </g>
            );
          })}
        </svg>

        {/* Readout — announced politely so keyboard/AT users hear the result
            of focusing a vertex, and the copy no longer tells them to do
            something only a mouse can do. */}
        <div
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          {hoveredIndex !== null ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-bg-primary border border-border px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider text-text-primary text-center font-bold shadow-lg"
            >
              {radarData[hoveredIndex].fullLabel}
            </motion.div>
          ) : (
            <div className="text-center select-none font-mono text-[7px] text-text-tertiary uppercase tracking-[0.2em]">
              Focus or hover points<br />to explore
            </div>
          )}
        </div>
      </div>
      <p id="radar-caption" className="mt-3 font-mono text-[9px] uppercase tracking-wider text-text-tertiary text-center">
        Radar Profile: Skills Distribution
      </p>
    </div>
  );
}
