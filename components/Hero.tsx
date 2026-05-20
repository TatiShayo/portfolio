'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ArrowRight, Mail } from 'lucide-react';
import { bio } from '@/lib/content';

const containerVariants = {
hidden: { opacity: 0 },
visible: {
opacity: 1,
transition: {
staggerChildren: 0.15,
delayChildren: 0.2,
},
},
};

const itemVariants = {
hidden: { opacity: 0, y: 30 },
visible: {
opacity: 1,
y: 0,
transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
},
};

const shapeVariants = {
animate: {
y: [0, -20, 0],
rotate: [0, 5, 0],
transition: {
duration: 6,
repeat: Infinity,
ease: 'easeInOut' as const,
},
},
};

export default function Hero() {
const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
useEffect(() => {
setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}, []);

const scrollTo = (id: string) => {
const el = document.querySelector(id);
if (el) el.scrollIntoView({ behavior: 'smooth' });
};

return (
<section
id="hero"
className="hero-gradient relative min-h-screen flex items-center justify-center overflow-hidden px-4"
>
{/* Floating decorative shapes */}
{!prefersReducedMotion && (
<>
<motion.div
variants={shapeVariants}
animate="animate"
className="absolute top-20 left-10 w-72 h-72 rounded-full bg-accent-muted blur-3xl opacity-20"
/>
<motion.div
variants={shapeVariants}
animate="animate"
custom={1}
className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-accent-muted blur-3xl opacity-10"
style={{ animationDelay: '-3s' }}
/>
<motion.div
variants={shapeVariants}
animate="animate"
custom={2}
className="absolute top-1/3 right-1/4 w-48 h-48 rounded-full border border-accent/20 blur-sm opacity-30"
style={{ animationDelay: '-1.5s' }}
/>
</>
)}

{/* Main content */}
<motion.div
variants={containerVariants}
initial="hidden"
animate="visible"
className="relative z-10 max-w-3xl mx-auto text-center"
>
<motion.p
variants={itemVariants}
className="text-sm md:text-base font-medium text-accent mb-4 tracking-widest uppercase"
>
Hello, I&apos;m
</motion.p>

<motion.h1
variants={itemVariants}
className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-heading leading-tight mb-6"
>
<span className="gradient-text">Tati Baraka</span>{' '}
<span className="text-text-primary">Shayo</span>
</motion.h1>

<motion.p
variants={itemVariants}
className="text-lg sm:text-xl text-text-secondary font-medium mb-4"
>
{bio.tagline}
</motion.p>

<motion.p
variants={itemVariants}
className="text-base sm:text-lg text-text-secondary/80 max-w-2xl mx-auto mb-10 leading-relaxed"
>
{bio.summary}
</motion.p>

<motion.div
variants={itemVariants}
className="flex flex-col sm:flex-row items-center justify-center gap-4"
>
<button
onClick={() => scrollTo('#projects')}
className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-accent text-white font-semibold text-base shadow-lg shadow-accent/25 hover:shadow-accent/40 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
>
View My Work
<ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
</button>

<button
onClick={() => scrollTo('#contact')}
className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-border bg-bg-card/50 text-text-primary font-semibold text-base hover:bg-bg-card hover:border-accent/50 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
>
<Mail className="h-5 w-5 text-accent" />
Get In Touch
</button>
</motion.div>
</motion.div>

{/* Scroll indicator */}
<motion.div
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
transition={{ delay: 1.5, duration: 0.8 }}
className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
>
<span className="text-xs text-text-secondary/50 tracking-widest uppercase">
Scroll
</span>
<motion.div
animate={
prefersReducedMotion
? {}
: { y: [0, 8, 0] }
}
transition={
prefersReducedMotion
? {}
: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const }
}
>
<ChevronDown className="h-5 w-5 text-accent/60" />
</motion.div>
</motion.div>
</section>
);
}
