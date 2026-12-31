# Tati Baraka Shayo — Portfolio

Personal portfolio for **Tati Baraka Shayo** — IT professional and independent researcher in Nairobi, Kenya.

Built with **Next.js 15** (App Router), **React 19**, **Tailwind v4**, **Framer Motion**, and **TypeScript**.

---

## Stack

| Layer | Choice |
|------|--------|
| Framework | Next.js 15 (App Router, Edge runtime for OG) |
| UI | React 19 + Tailwind v4 |
| Animation | Framer Motion + Lenis smooth scroll |
| Typography | Inter · Space Grotesk · JetBrains Mono · Caveat |
| Icons | Lucide |
| Email | Resend (graceful fallback when key missing) |
| Analytics | Vercel Speed Insights + Vercel Analytics |
| Hosting | Vercel |

---

## Local development

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

Visit http://localhost:3000.

---

## Environment variables

| Variable | Required | Purpose |
|---------|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | yes (in prod) | Canonical URL used by metadata, sitemap, JSON-LD. |
| `RESEND_API_KEY` | yes (for email) | Sends contact-form submissions via [Resend](https://resend.com). Without it, submissions are logged to the server console. |
| `CONTACT_TO_EMAIL` | no | Override where the contact form delivers. Defaults to `tatibaraka@gmail.com`. |
| `CONTACT_FROM_EMAIL` | no | "From" header. Defaults to `Portfolio <onboarding@resend.dev>`. Use a verified domain in production. |

Set these in **Vercel → Project → Settings → Environment Variables** before deploying.

---

## Project structure

```
app/
  layout.tsx                 # Root layout, metadata, JSON-LD, analytics
  page.tsx                   # Single-page composition
  fonts.ts                   # next/font Google declarations
  globals.css                # Theme tokens, print styles, reduced-motion
  providers.tsx              # Theme, smooth scroll, cursor, command palette
  opengraph-image.tsx        # Dynamic OG image (Edge runtime)
  twitter-image.tsx          # Reuses OG image for Twitter cards
  sitemap.ts · robots.ts · manifest.ts
  now/page.tsx               # /now — current focus snapshot
  uses/page.tsx              # /uses — gear & tools (uses.tech convention)
  cv/page.tsx                # /cv — plain-text ATS-friendly resume
  projects/page.tsx          # /projects — filterable case-study index
  projects/[slug]/page.tsx   # /projects/<slug> — full case studies
  api/contact/route.ts       # Contact form: Resend + honeypot + rate limit
  api/resume.json/route.ts   # JSON Resume export (jsonresume.org schema)

components/
  Hero · About · Skills · Projects · Experience · Testimonials · Contact
  ProjectsBrowser · TechBadge       # Used by /projects index
  Nav · Footer · ThemeToggle · MobileBottomNav
  CommandPalette · KeyboardShortcuts · EasterEggs (Konami + console hello)
  Terminal (v2) · InteractiveShell
  CustomCursor (respects pointer/hover/reduced-motion)
  LoadingScreen (450ms — skipped under reduced-motion)
  MarqueeTicker (pausable + reduced-motion aware)
  StatsCounter · NairobiClock · RadarChart (a11y data table inside)
  MagneticButton · TiltCard · SpotlightCard
  SectionHeading (copy-anchor link on hover)
  ScrollProgress · ScrollToTop · StickySection · SmoothScroll
  CvModal

lib/
  content.ts                 # All bio/skills/projects/experience data
                             # + getProjectBySlug / getRelatedProjects helpers
  site.ts                    # Single source for SITE_URL
  social-icons.tsx           # Shared social SVG iconMap

public/
  TATI BARAKA SHAYO CV.pdf
  favicon.svg
  humans.txt
  images/tati_portrait.jpg
```

## Routes

| Route | Purpose |
|------|--------|
| `/` | Main portfolio (hero, about, skills, projects, experience, shell, testimonials, contact) |
| `/projects` | Filterable index of all case studies with status + tag chips |
| `/projects/<slug>` | Full case study — problem, approach timeline, outcomes, lessons, stack, related |
| `/now` | Current focus snapshot (nownownow.com convention) |
| `/uses` | Daily-driver tools and gear (uses.tech convention) |
| `/cv` | Plain-text, ATS-friendly resume with print button + PDF/JSON download |
| `/api/contact` | POST — contact-form delivery via Resend |
| `/api/resume.json` | GET — JSON Resume (jsonresume.org schema) |
| `/opengraph-image` · `/twitter-image` | Edge-generated social cards |
| `/sitemap.xml` · `/robots.txt` · `/manifest.webmanifest` | Standard discoverability |
| `/humans.txt` | Old-school authorship credits |

## Terminal commands (try the shell on the home page)

Type `help` for the full menu. Highlights:
- **Info**: `about`, `whoami`, `whois tati`, `skills`, `experience`, `education`, `contact`, `social`, `cv`
- **Navigation**: `nav`, `open <section|page>` (e.g. `open projects`, `open /uses`)
- **Filesystem (fake)**: `ls`, `cat about.txt`, `tree`
- **System**: `neofetch`, `banner`, `theme dark`, `history`, `man <cmd>`
- **Fun**: `matrix`, `joke`, `fortune`, `weather`, `sudo hire tati`
- **UX**: Tab autocompletes commands and file/section args · ↑↓ scrolls history · Ctrl+L clears
- History persists across reloads via `localStorage`.

---

## Notable features

### Reliability
- **Prototype-chain lookups hardened.** `cat __proto__` / `cat toString` / `term-theme toString` used to resolve through `Object.prototype`, pushing a non-string into a `string`-typed field and crashing the homepage render. Both use `Object.hasOwn` now.
- **Terminal wrapped in an ErrorBoundary** so any future render failure is contained to the section instead of taking the page down.
- **Storage guarded.** `localStorage` / `sessionStorage` reads are shape-checked and wrapped — a tampered or unavailable store can no longer break command history or kill the app from inside `Providers`.
- **Timers cleared.** The boot sequence, confetti, and modal effects all collect and clear their timer handles.

### Shell semantics
- Pipe behaviour now matches a real shell: only stdout flows down the pipe, stderr is printed alongside it, `head`/`tail` accept `-N` and `-n 0`, and `wc -l` counts newlines rather than `split('\n').length`.
- `Shift+Tab` is no longer swallowed, and `preventDefault` only fires when there is actually something to complete — the terminal was a WCAG 2.1.2 keyboard trap.
- Auto-scroll targets only the terminal's own container; `scrollIntoView` used to drag the whole page down to the shell on boot and after every command.
- `open cv` / `open projects` work (the old `PAGES.includes(target)` branch was unreachable) and navigate via `router.push`.
- `echo __CLEAR__` no longer wipes the screen — clear is a structured `{ clear: true }` result, not a magic string.
- Rendered history is capped (`LOG_MAX`) and keyed by a monotonic id rather than an array index.

### Security
- **CSP** with `frame-ancestors`, `form-action`, `base-uri`, `upgrade-insecure-requests`.
- **HSTS** (2 years), **COOP**, **CORP**.
- **Permissions-Policy** denies camera/mic/geo/FLoC.
- **Contact API**: in-memory rate limit (3/min/IP) + honeypot + server-side sanitization + 4 KB message cap.

### Accessibility
- Skip-to-content link.
- `prefers-reduced-motion` respected by LoadingScreen, MarqueeTicker, StatsCounter, CustomCursor, confetti (Konami), and matrix rain.
- `pointer: fine` + `hover: hover` gating on CustomCursor — never breaks touch / a11y devices.
- Hero heading has `aria-label`; per-character spans are `aria-hidden`.
- RadarChart includes a screen-reader data table, plus focusable/keyboard-operable vertices with an `aria-live` readout.
- Marquee has a pause toggle.
- `:focus-visible` ring everywhere.
- **Command palette** is a real `listbox` with `aria-activedescendant`, focus moved in on open and restored on close.
- **Shortcuts help** dialog: focus trap, initial focus, and focus restoration — the `aria-modal` it always advertised is now backed by behaviour.
- **Terminal** output region is `role="log"` + `aria-live`, and the form has a reachable submit button.
- **Projects browser**: results counter is a permanent `role="status"` live region; filter chips expose `aria-pressed` and sit in labelled `role="group"` rows; the reset control stays mounted (and moves focus deliberately) instead of unmounting and dropping focus to `<body>`.
- Testimonials are `figure` / `blockquote` / `figcaption` with programmatically linked attribution.
- Interactive borders use `--color-border-strong` (≥3:1 vs. background per WCAG 1.4.11); foregrounds on accent use `--color-accent-on`, which flips per theme.
- Section reveal animations run once (`once: true`) instead of re-animating on every scroll pass.

### SEO
- Single canonical URL via `NEXT_PUBLIC_SITE_URL`.
- Schema.org `Person` JSON-LD with `sameAs`, `alumniOf`, `knowsAbout`, `knowsLanguage`, plus a root `WebSite` node referenced by `@id` from every page.
- Case studies carry complete **Article** JSON-LD — `datePublished`, `dateModified`, `image`, `inLanguage`, `wordCount`, and an `Organization` publisher with a logo (a bare `Person` publisher is ignored by Google's Article check).
- Breadcrumb URLs use the true canonical form (`https://host/`, not `https://host`).
- `CollectionPage` + `ItemList` on `/projects`, `ProfilePage` on `/cv`.
- Unknown `/projects/<slug>` now 404s instead of serving an indexable "Project not found" 200 (soft-404).
- Dynamic OG + Twitter image generated at the edge.
- Robots + sitemap referencing `/` and `/now`.

### Reliability
- **Prototype-chain lookups hardened.** `cat __proto__` / `cat toString` / `term-theme toString` used to resolve through `Object.prototype`, pushing a non-string into a `string`-typed field and crashing the homepage render. Both use `Object.hasOwn` now.
- **Terminal wrapped in an ErrorBoundary** so any future render failure is contained to the section instead of taking the page down.
- **Storage guarded.** `localStorage` / `sessionStorage` reads are shape-checked and wrapped — a tampered or unavailable store can no longer break command history or kill the app from inside `Providers`.
- **Timers cleared.** The boot sequence, confetti, and modal effects all collect and clear their timer handles.

### Performance
- Below-fold sections lazy-loaded via `next/dynamic`.
- `app/page.tsx` is a **Server Component** — the page shell ships as markup instead of a client-side opacity tween.
- LoadingScreen reduced to 250ms with a 200ms exit (~450ms before the hero was readable).
- Home page: **193 kB First Load JS** (was ~210 kB+ before the shell moved to the server).
- Below-fold `useInView` observers use `once: true`, ending repeated stagger re-runs and 0.8s tween restarts on every scroll pass.
- `getProjectBySlug` wrapped in React `cache` — one scan per request instead of three.

### Delight
- **⌘K** command palette (navigate, theme, CV, email, WhatsApp, "surprise me").
- **Konami code** (↑↑↓↓←→←→BA) → confetti.
- Styled **console.log** hello message for devs who open DevTools.
- **Interactive shell** section with real commands (`help`, `cv`, `matrix`, `sudo hire tati`).
- Live **Nairobi clock** + "Karibu" greeting in hero and footer.
- **Print stylesheet** — the page prints as a backup CV.

---

## Deployment

The repo is configured for Vercel. Any push to `main` triggers a production deploy.

1. Push to GitHub.
2. Import the repo in Vercel.
3. Add the env vars from `.env.example`.
4. (Optional) Add a custom domain in **Project → Settings → Domains**. Update `NEXT_PUBLIC_SITE_URL` to match.

### Pre-deploy checklist
- [ ] `npm run build` succeeds locally.
- [ ] `RESEND_API_KEY` is set in Vercel (or you accept the console-only fallback).
- [ ] `NEXT_PUBLIC_SITE_URL` matches the production domain.

---

## Upgrade paths

See **[ROADMAP.md](./ROADMAP.md)** for the full categorized backlog —
~80 prioritized improvements across content, performance, accessibility,
SEO, security, design, terminal extensions, AI features, and developer
experience. Each item has priority (P0–P3), effort (S/M/L/XL), why,
what, and where, written so any developer or AI agent can pick it up
without context from this session.

The highest-impact items (P0) right now:
1. Buy a custom domain and set `NEXT_PUBLIC_SITE_URL`
2. Set `RESEND_API_KEY` in Vercel so the contact form actually delivers
3. Submit the sitemap to Google Search Console
4. Push real GitHub repos so the linked username doesn't 404
5. Ship at least one `/blog` post (the single biggest SEO unlock)

---

## License

All content (text, images, CV) © Tati Baraka Shayo.
Code structure may be borrowed for educational reference — please don't clone the persona.
