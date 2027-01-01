# Portfolio: Tati Baraka Shayo

## Project
- Next.js 15 + Tailwind v4 + Framer Motion + TypeScript
- Editorial / brutalist theme — light default (`#faf8f5`), dark via `next-themes`
- Emerald accent (`#047857` light — AA as text on paper / `#34d399` dark); warm stone ink scale in light theme; `--selection-fg` per theme
- Dependencies: `framer-motion`, `lenis`, `lucide-react`, `next-themes`, `resend`, `typed.js`, `@vercel/speed-insights`, `@vercel/analytics`

## Structure
- `app/`
  - `layout.tsx` — metadata, JSON-LD, Speed Insights, Analytics, skip-to-content link
  - `page.tsx` — single-page composition (dynamic imports for below-fold)
  - `globals.css` — tokens, print styles, reduced-motion, focus rings
  - `providers.tsx` — Theme (system default), SmoothScroll, CustomCursor, CommandPalette, EasterEggs
  - `opengraph-image.tsx` + `twitter-image.tsx` — Edge-runtime OG generator
  - `sitemap.ts` · `robots.ts` · `manifest.ts` (all driven by `lib/site.ts`)
  - `now/page.tsx` — `/now` snapshot
  - `uses/page.tsx` — `/uses` (uses.tech convention)
  - `cv/page.tsx` — `/cv` plain-text ATS-friendly resume
  - `projects/page.tsx` — `/projects` filterable index
  - `projects/[slug]/page.tsx` — `/projects/<slug>` case-study pages
  - `api/contact/route.ts` — Resend + honeypot + 3-per-min rate limit
  - `api/resume.json/route.ts` — JSON Resume export (jsonresume.org schema)
- `components/` — Hero (time-of-day greeting), About, Skills, Projects, ProjectsBrowser, TechBadge, Experience, Testimonials, Contact, Nav, Footer, ThemeToggle, SectionHeading (with copy-anchor), SmoothScroll, ScrollProgress, ScrollToTop, MagneticButton, MobileBottomNav, KeyboardShortcuts, **ShortcutsHelp** (`?` cheat-sheet modal), **JsonLd** (structured-data script tag), **CommandPalette**, **EasterEggs**, **NairobiClock**, **InteractiveShell**, Terminal (v3 — pipes, cowsay/top/vim, term-theme, Tab autocomplete, persistent history, neofetch, theme, nav, ls/cat/tree), **ProjectArt** (deterministic seeded SVG art per project — cards + case-study hero), MarqueeTicker (`direction` prop — dual-row on home), StatsCounter, RadarChart, TiltCard, SpotlightCard, CvModal, CustomCursor, StickySection
- `lib/`
  - `content.ts` — bio, skills, **projects (rich case-study fields)**, experience, socialLinks, navLinks, education, `getProjectBySlug` / `getRelatedProjects` helpers
  - `site.ts` — `SITE_URL` single source of truth (env: `NEXT_PUBLIC_SITE_URL`)
  - `schema.ts` — JSON-LD builders (BreadcrumbList, Article, CollectionPage) rendered via `components/JsonLd.tsx` on all sub-pages
  - `social-icons.tsx` — shared SVG `iconMap`

## Design tokens (globals.css @theme)
- bg: `--color-bg-primary`, `-secondary`, `-card`, `-elevated`
- text: `--color-text-primary`, `-secondary`, `-tertiary`
- accent: `--color-accent`, `--color-accent-hover`, **`--color-accent-on`**
- border: `--color-border`, **`--color-border-strong`**
- fonts: Inter (sans), Space Grotesk (heading), JetBrains Mono (mono), Caveat (handwritten)

**Always use `--color-accent-on` for foregrounds placed on an accent
background, and `--color-border-strong` for the boundary of interactive
components.** `text-white` on the accent reads at ~1.9:1 in dark mode
(accent `#34d399` → `--accent-on` `#06251b`), and `--color-border` is
~1.46:1 against `bg-card` in dark mode, failing WCAG 1.4.11 once alpha is
applied. `--selection-fg` exists for the same reason — do not reintroduce
`text-white` on accent surfaces.

## New modules
- `lib/command-palette.ts` — imperative `useCommandPalette()` (`open` / `close` /
  `toggle`) backed by a `CustomEvent`. Nav uses it; **never** synthesize a
  `KeyboardEvent` to drive the palette.
- `lib/schema.ts` — JSON-LD builders. `Person` + `WebSite` live in `app/layout.tsx`;
  pages reference them by `@id`. `projectArticleJsonLd` is complete
  (`datePublished`, `dateModified`, `image`, `inLanguage`, `wordCount`,
  `Organization` publisher with logo).
- `lib/content.ts` — `projectStatusMeta` / `getStatusMeta` are the **single**
  source of truth for status label + tone. Previously three divergent copies
  existed in ProjectsBrowser, Projects, and the case-study page.

## Conventions
- All interactive components are `'use client'`.
- Below-fold sections dynamically imported in `app/page.tsx` (a **Server
  Component** — do not add `'use client'` to it).
- Animations respect `prefers-reduced-motion`. Long marquees and counters honor it.
- **Server-rendered content must be visible without JavaScript.** No splash
  screens, and no framer-motion `initial` opacity above the fold — use the
  `.hero-rise` CSS animation.
- **No `app/loading.tsx`.** The pages are static; a root loading boundary makes
  React ship the page inside a hidden `<div>` that only JavaScript reveals.
- **Reveal animations use `once: true`.** `once: false` made sections fade back
  to `opacity: 0` on every scroll pass and re-ran 0.8s tweens each time.
- Custom cursor only activates on `(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)`.
- Email never sent without `RESEND_API_KEY` — graceful console fallback.
- Phone stored as display string in `bio.phone`; E.164 in `bio.phoneE164` for `tel:` links.
- Project cards hide GitHub/Live buttons when fields are missing or `'#'`.
- **Use `Object.hasOwn` for any lookup into a string-valued record** (the fake
  filesystem, terminal themes). Bare truthiness lets `toString` / `__proto__`
  resolve via `Object.prototype` and crash the render.
- **Never `preventDefault` a key before you know you have something to do.**
  That is what made Tab a keyboard trap in the terminal and killed `/` outside
  the homepage.

## Env vars (see .env.example)
- `NEXT_PUBLIC_SITE_URL` — canonical site URL
- `RESEND_API_KEY` — contact form delivery
- `CONTACT_TO_EMAIL` — override recipient
- `CONTACT_FROM_EMAIL` — sender header

## Keyboard
- `⌘K` / `Ctrl+K` → Command palette
- `1`–`6` → jump to sections (plain keys only — modifier combos are left to the browser)
- `/` → focus contact form (only when the contact form is on the page — see KeyboardShortcuts)
- `?` → keyboard-shortcuts cheat sheet (ShortcutsHelp)
- `Home` / `End` → top / bottom
- `Shift+Tab` → always moves focus out of the terminal input
- `↑↑↓↓←→←→BA` → Konami confetti

## Future work
See [ROADMAP.md](./ROADMAP.md) — categorized backlog of every improvement
considered but not yet shipped, with priority/effort estimates and enough
spec for a fresh AI agent to pick up any item cold.
See [IMPROVEMENTS.md](./IMPROVEMENTS.md) — 2026-07-07 audit record (bugs
fixed, security/a11y/SEO patches) + prioritized next steps, repo-hygiene
list, and CV/brand content improvements.

## Terminal commands (#shell section, Terminal.tsx)
- **SYSTEM**: help · man <cmd> · clear · history · banner · motd · neofetch · date · echo · theme [light|dark|system|toggle] · term-theme [default|amber|green|white]
- **INFO**: about · whoami · whois tati · skills · experience · education · contact · social · cv
- **NAV**: nav · open <section|page> · goto (alias)
- **FS** (fake): ls · pwd · cat <file> · tree
- **FUN**: matrix · joke · fortune · quote · weather · sudo hire tati · cowsay <text> · top · vim/nano/emacs (gag)
- **PIPES**: `cmd | grep [-i] <pat> | head [-n N] | tail [-n N] | wc [-l]` — e.g. `skills | grep -i network`
  - Only **stdout** flows down the pipe; `error` lines go to stderr and are printed alongside.
  - `head`/`tail` accept `-n N` and a bare `-N`; `-n 0` yields nothing, not the default 10.
  - `wc -l` counts newline characters, so empty input reports `0`.
- **UX**: Tab autocompletes (incl. term-theme + theme args) · **Shift+Tab always leaves the input** · ↑↓ for history · Ctrl+L clears
- History persisted in `localStorage` (`tati-terminal-history-v1`, max 50); terminal theme in `tati-terminal-theme-v1`
- `runCommand` returns `CommandResult` (`{ clear?: boolean; lines: LogLine[] }`) — a discriminated result, **not** a magic string like `'__CLEAR__'`
- Rendered log is capped at `LOG_MAX` (400) and each `LogLine` carries a monotonic `id`
