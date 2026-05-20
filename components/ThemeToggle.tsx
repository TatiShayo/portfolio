'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
const { theme, setTheme } = useTheme();
const [mounted, setMounted] = useState(false);

useEffect(() => {
setMounted(true);
}, []);

if (!mounted) {
return (
<button
aria-label="Toggle dark mode"
role="button"
className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-border bg-bg-card text-text-secondary hover:text-accent transition-colors"
>
<span className="h-5 w-5" />
</button>
);
}

const isDark = theme === 'dark';

const toggle = () => setTheme(isDark ? 'light' : 'dark');

return (
<button
onClick={toggle}
aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
role="button"
className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-border bg-bg-card text-text-secondary hover:text-accent hover:border-accent/30 transition-colors"
>
<AnimatePresence mode="wait" initial={false}>
<motion.span
key={isDark ? 'moon' : 'sun'}
initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
animate={{ opacity: 1, rotate: 0, scale: 1 }}
exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
transition={{ duration: 0.25, ease: 'easeInOut' as const }}
className="absolute"
>
{isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
</motion.span>
</AnimatePresence>
</button>
);
}
