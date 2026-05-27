/**
 * TechBadge — small, consistent tech / tool chips used across project cards
 * and case-study pages. Pure presentational, no client JS needed.
 */
interface TechBadgeProps {
  label: string;
  size?: 'sm' | 'md';
  accent?: boolean;
}

export default function TechBadge({ label, size = 'sm', accent = false }: TechBadgeProps) {
  const sizing =
    size === 'md' ? 'px-3 py-1 text-[10px]' : 'px-2 py-0.5 text-[9px]';
  const tone = accent
    ? 'border-accent text-accent'
    : 'border-border text-text-primary';
  return (
    <span
      className={`inline-flex items-center font-bold font-mono uppercase tracking-wider border ${tone} ${sizing}`}
    >
      {label}
    </span>
  );
}
