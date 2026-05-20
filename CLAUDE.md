# Portfolio: Tati Baraka Shayo

## Project
- Next.js 15 + Tailwind v4 + Framer Motion + TypeScript
- Dark theme (#0a0a0f) with emerald accent (#10b981)
- Dependencies: @tsparticles/react@3, @tsparticles/slim@3, typed.js@3, open-props

## Current Structure
- `app/` - Next.js app (layout.tsx, page.tsx, fonts.ts, globals.css, providers.tsx)
- `components/` - Hero.tsx, About.tsx, Skills.tsx, Projects.tsx, Experience.tsx, Testimonials.tsx, Contact.tsx, Nav.tsx, Footer.tsx, ThemeToggle.tsx, SectionHeading.tsx, SmoothScroll.tsx, ScrollProgress.tsx, MagneticButton.tsx, AnimatedSection.tsx
- `lib/content.ts` - All data (bio, skills, projects, experience, socialLinks, navLinks)

## Key Design Tokens (globals.css @theme)
- bg-primary: #0a0a0f, bg-secondary: #111118, bg-card: #1a1a25
- text-primary: #e4e4e7, text-secondary: #9ca3af
- accent: #10b981, accent-hover: #34d399, accent-muted: rgba(16,185,129,0.15)
- border: #27272a
- font-sans: Inter, font-heading: Space Grotesk (falls back to Inter)

## Design Preferences
- Clean, modern, trendy developer portfolio
- Glassmorphism on cards (frosted glass effect)
- Animated scroll reveals via Framer Motion
- Particle background effects in hero
- Typing animation for tagline
- Smooth scroll via Lenis
- All components are 'use client' (app router)
