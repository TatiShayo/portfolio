# Portfolio: Tati Baraka Shayo

## Project
- Next.js 15 + Tailwind v4 + Framer Motion + TypeScript
- Editorial / brutalist theme — light default (`#faf8f5`), dark via `next-themes`
- Emerald accent (`#10b981` light / `#34d399` dark)
- Dependencies: `framer-motion`, `lenis`, `lucide-react`, `next-themes`, `resend`, `typed.js`, `@vercel/speed-insights`, `@vercel/analytics`

## Structure
- `app/`
  - `layout.tsx` — metadata, JSON-LD, Speed Insights, Analytics, skip-to-content link
  - `page.tsx` — single-page composition (dynamic imports for below-fold)
  - `globals.css` — tokens, print styles, reduced-motion, focus rings
  - `providers.tsx` — Theme (system default), SmoothScroll, CustomCursor, CommandPalette, EasterEggs
  - `opengraph-image.tsx` + `twitter-image.tsx` — Edge-runtime OG generator
  - `sitemap.ts` · `robots.ts` · `manifest.ts` (all driven by `lib/site.ts`)
  - `now/page.tsx` — `/now` snapshot page
  - `api/contact/route.ts` — Resend + honeypot + 3-per-min rate limit
- `components/` — Hero, About, Skills, Projects, Experience, Testimonials, Contact, Nav, Footer, ThemeToggle, SectionHeading, SmoothScroll, ScrollProgress, ScrollToTop, MagneticButton, MobileBottomNav, KeyboardShortcuts, **CommandPalette**, **EasterEggs**, **NairobiClock**, **InteractiveShell**, Terminal, MarqueeTicker, StatsCounter, RadarChart, TiltCard, SpotlightCard, CvModal, CustomCursor, LoadingScreen, StickySection
- `lib/`
  - `content.ts` — bio, skills, projects, experience, socialLinks, navLinks, education
  - `site.ts` — `SITE_URL` single source of truth (env: `NEXT_PUBLIC_SITE_URL`)
  - `social-icons.tsx` — shared SVG `iconMap`

## Design tokens (globals.css @theme)
- bg: `--color-bg-primary`, `-secondary`, `-card`, `-elevated`
- text: `--color-text-primary`, `-secondary`, `-tertiary`
- accent: `--color-accent`, `--color-accent-hover`
- border: `--color-border`
- fonts: Inter (sans), Space Grotesk (heading), JetBrains Mono (mono), Caveat (handwritten)

## Conventions
- All interactive components are `'use client'`.
- Below-fold sections dynamically imported in `app/page.tsx`.
- Animations respect `prefers-reduced-motion`. Long marquees and counters honor it.
- Custom cursor only activates on `(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)`.
- Email never sent without `RESEND_API_KEY` — graceful console fallback.
- Phone stored as display string in `bio.phone`; E.164 in `bio.phoneE164` for `tel:` links.
- Project cards hide GitHub/Live buttons when fields are missing or `'#'`.

## Env vars (see .env.example)
- `NEXT_PUBLIC_SITE_URL` — canonical site URL
- `RESEND_API_KEY` — contact form delivery
- `CONTACT_TO_EMAIL` — override recipient
- `CONTACT_FROM_EMAIL` — sender header

## Keyboard
- `⌘K` / `Ctrl+K` → Command palette
- `1`–`6` → jump to sections
- `/` → focus contact form
- `Home` / `End` → top / bottom
- `↑↑↓↓←→←→BA` → Konami confetti
