# ROADMAP — future upgrades

This document lists work that could meaningfully improve the portfolio but
hasn't been done yet. Written so another developer (or AI agent) can pick up
any item without needing to ask Tati a clarifying question.

Each item has:

- **Priority** — `P0` ship soon · `P1` high value · `P2` nice to have · `P3` only if bored
- **Effort** — `S` < 1 hour · `M` 1–4 hours · `L` half-day · `XL` multi-day
- **Why** — the user/SEO/credibility outcome
- **What** — the concrete change
- **Where** — files / routes / commands involved

Items are grouped by theme, not strictly ordered. Within each group, P0/P1
items appear first.

---

## Shipped since v2 (do not re-plan these)

| Item | Status |
|------|--------|
| BreadcrumbList / Article / CollectionPage JSON-LD | ✅ complete Article set (dates, image, inLanguage, Organization publisher) |
| Terminal pipes (`cmd \| grep`) | ✅ stdout/stderr split, correct `head -N` / `-n 0` / `wc -l` |
| Terminal theme variants (`term-theme`) | ✅ + prototype-safe lookup |
| `vim` / `nano` / `cowsay` / `top` | ✅ + aliases now registered in `help`/`man`/Tab |
| Keyboard-shortcut cheat sheet (`?`) | ✅ + real focus trap / restore |
| `getProjectBySlug` lookups | ✅ wrapped in React `cache` |
| Tertiary text contrast | ✅ ≥4.5:1 both themes |
| Accent-on / border-strong tokens | ✅ new `--color-accent-on`, `--color-border-strong` |
| Time-of-day greeting | ✅ in Hero |
| `once: true` reveal animations | ✅ across all sections |
| `hidden` reset control (focus preservation) | ✅ + `role="status"` live region |
| `app/page.tsx` as Server Component | ✅ — 193 kB First Load JS |
| Terminal prototype-chain crash | ✅ `Object.hasOwn` + ErrorBoundary |
| Terminal Shift+Tab keyboard trap | ✅ |
| Soft-404 on unknown project slugs | ✅ `notFound()` + `dynamicParams = false` |
| `furtherReading` on case studies | ✅ on 2 of 4 projects |
| `lib/command-palette.ts` imperative API | ✅ replaces synthesised KeyboardEvent |

---

## 0 · Non-code prerequisites Tati needs to do himself

These are *blockers* on most of the items below — call them out before doing
any other work.

| Task | Why | Where |
|------|-----|-------|
| **Buy a custom domain** (`tatibaraka.com`, `tatishayo.com`, `tati.dev`) | The `*.vercel.app` URL signals "side project" and capped social-share quality. ~$10–15/yr at Namecheap, Porkbun, or Cloudflare Registrar. | Domain registrar of choice |
| **Set `NEXT_PUBLIC_SITE_URL`** to the new domain | Single env var swap → metadata, sitemap, JSON-LD, OG canonical all update. | Vercel → Project → Environment Variables |
| **Set `RESEND_API_KEY`** in Vercel | Without this, the contact form silently logs to console and nobody gets emailed. Free tier covers a portfolio comfortably. | https://resend.com → API Keys |
| **Verify a sending domain in Resend** | Lets you set `CONTACT_FROM_EMAIL` to `hello@yourdomain.com` instead of the shared `onboarding@resend.dev`. Massively improves deliverability and looks professional. | Resend → Domains |
| **Submit sitemap to Google Search Console** | Otherwise discoverability is luck-of-the-draw. Verify domain ownership via DNS, then submit `https://yourdomain.com/sitemap.xml`. | https://search.google.com/search-console |
| **Submit sitemap to Bing Webmaster Tools** | Bing powers DuckDuckGo and ChatGPT search. Same shape as Google. | https://www.bing.com/webmasters |
| **Create a `tatibaraka` GitHub user/org and push real repos** | The site links to `github.com/tatibaraka` in JSON-LD, social, command palette. If the username doesn't exist, those links 404 and look broken. | GitHub |

---

## 1 · Content depth — the single biggest remaining gap

### P0 · /blog with at least 3 real posts · L

**Why** — Static portfolio pages don't attract organic search. One thoughtful
blog post can outrank 100 portfolios for a long-tail keyword. Three posts
on topics Tati already knows (IT support runbooks, CCNA notes, research
workflows) would generate steady traffic for months.

**What** — Add `app/blog/page.tsx` (index) and `app/blog/[slug]/page.tsx`
(detail). Source posts from `content/blog/*.mdx` using `next-mdx-remote`
or directly via the `@next/mdx` plugin. Include reading time
(`reading-time` npm package), publish date, last-updated date, tags.

**Where** — `app/blog/`, new `content/blog/` directory, `package.json`
(add `next-mdx-remote` + `gray-matter` + `reading-time`), `lib/blog.ts`
helper, `app/sitemap.ts` (include posts).

**Topic suggestions Tati could actually write**:
1. *"How I built a 12-runbook IT knowledge base in two weeks"* — turn the TWASCO case study into a how-to.
2. *"CCNA in three months while studying full-time — what worked"* — useful to other students.
3. *"Notes on doing independent research for paying clients"* — pull from the freelance experience.
4. *"Setting up a Windows + WSL2 dev environment from scratch in Kenya"* — locale-specific = great long-tail SEO.

### P1 · Real screenshots / generated SVG diagrams per project · M

**Why** — Case study pages are pure text right now. A topology diagram on
the Network Infrastructure project, a folder taxonomy tree on the Oxygène
project, a screenshot of the TWASCO runbook table — each is worth a
thousand bullet points.

**What** — Either commit real PNG/SVG diagrams under
`public/images/projects/<slug>/` and reference them in
`lib/content.ts` Project type, OR generate SVG diagrams as React components
co-located with each project (no PNG export needed).

**Where** — Extend the `Project` type with `diagrams?: { src: string; alt: string; caption?: string }[]`. Render them in `app/projects/[slug]/page.tsx` between the "Approach" and "Outcomes" sections.

### P1 · Reading time + word count on /now · S

**Why** — Trivial UX signal that makes content feel curated.

**What** — Calculate at build time using `reading-time` package or a tiny inline word-count.

**Where** — `app/now/page.tsx` — display under the "Updated" date.

### P2 · RSS feed for /now updates and (eventually) /blog · M

**Why** — Power users subscribe via RSS readers. Free + signals technical depth.

**What** — `app/rss.xml/route.ts` returning RSS 2.0 XML. Add
`<link rel="alternate" type="application/rss+xml" href="/rss.xml" />` to
`app/layout.tsx` `<head>`.

**Where** — New route, `app/layout.tsx` head augmentation, footer link.

### P2 · Comments on /now and /blog via Giscus · S

**Why** — Engagement without running a database. Giscus uses GitHub Discussions as the comment store.

**What** — Sign up at https://giscus.app, get the config snippet, drop it
into the bottom of /now and each /blog post.

**Where** — New `<Giscus />` client component, mounted on the relevant pages.

### P3 · /writing and /talks pages if Tati has the material · M

**Why** — Separate research output and speaking history from project case studies.

**What** — Same shape as /projects but with different data shape (paper title, publication, link, abstract / talk title, venue, date, slides URL).

---

## 2 · Project section deepening

### P1 · Featured project hero — beyond text · M

**Why** — Right now the featured project is just a bigger card with the same content. A short looping GIF / video, a hero image, or a metric callout would make it pop.

**What** — Add `heroMedia?: { type: 'image' | 'video'; src: string; poster?: string }` to the `Project` type. Conditionally render in `<FeaturedCard />`.

**Where** — `lib/content.ts`, `components/ProjectsBrowser.tsx`.

### P1 · Stack icons via simple-icons CDN · S

**Why** — Currently stack badges are plain text. Real icons (Cisco logo, Windows logo, GitHub mark) raise visual quality at zero perceptible cost.

**What** — Use `simple-icons` npm package or its CDN. Map each tech name in
`lib/content.ts` stack array to a slug. Render an `<svg>` in `<TechBadge />` when a slug exists; fall back to text only when missing.

**Where** — `components/TechBadge.tsx`, optional `lib/tech-icons.ts` mapping.

### P2 · Combined tag + status filter on /projects · S

**Why** — Right now the filter is category-only. Adding tag chips (research, security, etc.) and a status toggle would help large catalogues.

**What** — Extend `ProjectsBrowser.tsx` filter UI to AND-combine category + selected tags + status.

**Where** — `components/ProjectsBrowser.tsx`.

### P2 · "Inspired by" / "Built with" / "Read more" links per case study · S

**Why** — Honest attribution and external context. A small "Further reading" block at the bottom of each case study with 2–4 vetted links makes the page feel curated.

**What** — Add `furtherReading?: { title: string; url: string; source: string }[]` to `Project`, render at bottom of `app/projects/[slug]/page.tsx`.

### P3 · Generative ASCII / SVG project hero (no real screenshot needed) · M

**Why** — When real screenshots don't exist, an abstract generative visual is better than a stock photo.

**What** — Tiny `<ProjectHero seed={slug} />` component that renders deterministic SVG art (e.g. perlin-noise wave, geometric grid) seeded by the project slug.

---

## 3 · Terminal extensions — since Tati loves the shell

### P1 · `whisper` command — send anonymous message · M

**What** — `whisper <message>` POSTs to a new `/api/whisper` endpoint that
funnels through the existing Resend integration (or just logs server-side).
Same rate limit + honeypot pattern as `/api/contact`.

**Where** — `app/api/whisper/route.ts`, `components/Terminal.tsx` add `whisper` case.

### P1 · Pipes (`skills | grep network`) · M

**Why** — Surprisingly easy to fake and instantly makes the shell feel real.

**What** — In `Terminal.tsx`'s `runCommand`, detect `|`, run the left command, then filter/transform the output with `grep`/`head`/`tail`/`wc`.

**Where** — `components/Terminal.tsx`.

### P1 · Theme variants for the terminal itself · S

**Why** — Retro-amber-on-black, green-on-black, white-on-black — fun option without changing the site theme.

**What** — `term-theme <classic|amber|green|white>` command that sets a CSS variable on the terminal element.

**Where** — `components/Terminal.tsx`, `app/globals.css`.

### P2 · `vim` / `nano` / "how do I exit vim" gag · S

**What** — `vim about.txt` enters a fake editor mode. Pressing any key shows "Type `:q` to quit." Typing `:q` exits. The whole point is the joke.

**Where** — `components/Terminal.tsx`.

### P2 · `cowsay <text>` · S

**What** — Classic. Returns ASCII cow with speech bubble.

### P2 · `top` — fake process list · S

**What** — Returns a stylized table: `pid │ command │ %cpu │ %mem` listing
fun fake processes (`tati-os`, `coffee-daemon`, `imposter-syndrome`,
`learning.exe`).

### P2 · Sound effects (opt-in) · M

**What** — `sound on` / `sound off` command. When on, key clicks and command-execute play a soft synth tone via Web Audio API. Disabled by default. Respects `prefers-reduced-motion`.

### P3 · `play <song>` — easter egg referencing favorite tracks · S

**What** — Returns ASCII art of a playlist or links to a Spotify/YouTube playlist.

### P3 · Aliases (`alias x=ls`) persisted to localStorage · M

**What** — Standard shell alias mechanism. Probably overkill but a perfectionist would love it.

### P3 · Tab completion ranked by usage frequency · S

**What** — Track per-command usage counter in localStorage; when Tab autocomplete has multiple matches, sort by frequency.

---

## 4 · SEO depth

### P0 · BreadcrumbList schema on every sub-page · S

**Why** — Google shows breadcrumb URLs in search results instead of full slugs when this schema is present.

**What** — Add a `<script type="application/ld+json">` per page with the
BreadcrumbList graph. Or build a shared `<Breadcrumb json>` component.

**Where** — `app/projects/[slug]/page.tsx`, `app/now/page.tsx`, `app/uses/page.tsx`, `app/cv/page.tsx`.

### P0 · Article schema on case studies · S

**Why** — Lets case studies appear as articles in Google's enhanced SERPs.

**What** — Add Article JSON-LD per case study (datePublished, dateModified, author, headline, articleBody summary).

**Where** — `app/projects/[slug]/page.tsx`.

### P1 · CollectionPage schema on /projects · S

**What** — `@type: CollectionPage` with `mainEntity` referencing the project list.

### P1 · WebSite + SearchAction schema · S

**Why** — Tells Google your site has a search box, which it then exposes in SERPs.

**What** — `@type: WebSite` JSON-LD with `potentialAction: SearchAction` in `app/layout.tsx`. Requires actually having `/search?q=...`.

### P2 · Submit to IndexNow (Bing, Yandex, Seznam) · S

**What** — Add `app/indexnow/[key]/route.ts` serving the key file, then POST to `https://api.indexnow.org/indexnow` on every deploy via GitHub Action.

### P2 · OG image variants per page · M

**What** — Different OG image for `/projects`, `/now`, `/uses`, `/cv`. Each
shows page name + accent visual.

**Where** — `app/projects/opengraph-image.tsx`, etc.

### P2 · Open Graph article tags · S

**What** — `article:published_time`, `article:author`, `article:section` for case studies and blog posts.

---

## 5 · Performance

### P1 · Replace Lenis smooth scroll with native CSS · S

**Why** — Lenis is ~15kB gzipped. Modern browsers handle `scroll-behavior: smooth` and momentum natively. Worth a measurement: ship without Lenis behind an A/B flag, check Web Vitals after a week.

**What** — Delete `components/SmoothScroll.tsx` import in `app/providers.tsx`, ensure `html { scroll-behavior: smooth }` (already set).

### P1 · Audit and reduce framer-motion usage where CSS works · M

**Why** — Framer Motion is ~50kB gzipped. Many of the simple fades and slides on this site would be 200 bytes of CSS. Keep framer-motion only for layout animations and AnimatePresence.

**What** — Replace simple `motion.div` initial/animate fades with CSS `@keyframes` + `prefers-reduced-motion` gating.

### P1 · Convert `tati_portrait.jpg` to AVIF + WebP · S

**Why** — `next/image` will negotiate the right format if both exist. AVIF is typically 30–50% smaller than JPEG.

**What** — Use `squoosh` CLI or any image optimizer. Commit `tati_portrait.avif` and `tati_portrait.webp` alongside the JPEG; `next/image` picks the best automatically.

### P2 · Full PWA with service worker (offline support) · L

**Why** — The manifest already exists. Adding a service worker via `@serwist/next` makes the site installable and offline-readable.

**What** — Install `@serwist/next`, configure precaching for static routes and runtime cache for fonts/images.

### P2 · Static-export the home page · M

**Why** — Currently the page renders dynamically because it's `'use client'`. Splitting Hero into a server-rendered shell with hydrated client islands would unlock pure static delivery.

**What** — Refactor `app/page.tsx` to a Server Component that renders sectional Server Components, each importing client-only widgets (Hero typing, MarqueeTicker, Terminal) as islands.

---

## 6 · Accessibility (more)

### P1 · Fix tertiary text contrast · S

**Why** — `--color-text-tertiary` (`#999` on `#faf8f5` light, `#555` on `#0c0c0c` dark) sits at ~2.8:1 contrast — below WCAG 2.1 AA (4.5:1 for normal text, 3:1 for large). The 9–10px font sizes make it worse.

**What** — Darken `--color-text-tertiary` in light theme to at least `#6b6b6b` and lighten in dark to at least `#a0a0a0`. Re-audit all font sizes that use it.

**Where** — `app/globals.css` `:root` and `html.dark` blocks.

### P1 · Keyboard shortcuts cheat-sheet modal (`?`) · S

**What** — Pressing `?` (Shift+/) opens a modal listing every keyboard shortcut. Standard convention on docs / dev sites.

**Where** — Extend `components/KeyboardShortcuts.tsx` + new `<ShortcutsHelp />` modal.

### P2 · Live region announces theme + section changes · S

**What** — `<div aria-live="polite" role="status" className="sr-only">{currentMessage}</div>` mounted once, updated when theme toggles or active section changes.

**Where** — `app/providers.tsx`.

### P2 · Run axe-core in CI + Playwright a11y tests · M

**What** — Add `@axe-core/playwright` test that visits each route and asserts zero violations. Run in GitHub Actions.

---

## 7 · Security (already strong — these are belt-and-braces)

### P1 · Cloudflare Turnstile on contact form · M

**Why** — Honeypot + rate limit catches lazy bots. Turnstile catches the rest with zero UX impact for humans.

**What** — Sign up at https://www.cloudflare.com/products/turnstile/. Get site key + secret key. Add `@marsidev/react-turnstile` to the contact form. Verify the token in `/api/contact` against `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

**Env**: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.

### P1 · Move CSP to nonce-based · M

**Why** — Current CSP has `'unsafe-inline'` on `script-src` for Next.js runtime. Nonce-based CSP eliminates the unsafe directives.

**What** — Add Next.js middleware that generates a nonce per request, injects into the CSP header, and Next applies it to all `<script>` tags automatically (supported in Next 15).

**Where** — `middleware.ts` (new), `next.config.ts` (remove `'unsafe-inline'` from script-src).

### P2 · CSP report-only endpoint · S

**What** — Add `Content-Security-Policy-Report-Only` with `report-to`/`report-uri` pointing at a `/api/csp-report` route. Logs violations to console for now; could later go to Sentry.

### P2 · Privacy policy page · S

**Why** — Vercel Analytics + Speed Insights don't collect identifying data, but a one-page disclosure builds trust and is required in some jurisdictions when collecting any data via forms.

**What** — `app/privacy/page.tsx` — short, plain English. Link from footer.

---

## 8 · Analytics + observability

### P1 · Sentry for error reporting · S

**Why** — When something breaks in prod for a real visitor, you'll know about it the same day instead of when they email to complain (which they won't).

**What** — `npx @sentry/wizard@latest -i nextjs`. Free tier covers a portfolio comfortably.

### P1 · Lighthouse CI in GitHub Actions · S

**What** — `.github/workflows/lighthouse.yml` runs `@lhci/cli` on every PR. Fails the build if performance/a11y/best-practices/SEO drop below thresholds (e.g. 90/95/95/95).

### P2 · Web Vitals badge in footer · S

**What** — Tiny widget that fetches the latest Speed Insights p75 LCP/CLS/INP and displays as colored chips. Builds public-trust signal.

### P3 · "Last deployed at" timestamp in footer · S

**What** — Inject `NEXT_PUBLIC_BUILD_TIME` at build time, render in footer.

---

## 9 · Design / brand

### P1 · Time-of-day greeting · S

**Why** — Adds warmth. "Good morning, friend." at 8am EAT feels personal.

**What** — In `<Hero />`, swap the static "Karibu · Welcome" for a small line that varies by hour (`getHours()` in Nairobi tz): morning / afternoon / evening / night.

### P1 · Multi-size favicon set + Apple touch icons · S

**Why** — Currently only `favicon.svg`. iOS bookmarking, Slack previews, and old browsers want PNGs at 16/32/180/192/512.

**What** — Use https://realfavicongenerator.net (free) from the SVG, drop the output PNGs into `/public/`, update `app/layout.tsx` `icons` metadata.

### P2 · Handwritten signature in footer · S

**What** — Caveat font is already loaded. Use it for "— Tati" at the end of the About section instead of the printed name.

### P3 · Seasonal accent tweak · S

**What** — Tiny variation in `--color-accent` per Kenyan season (long rains, short rains, dry). Subtle. Could be cheesy if done wrong — measure twice.

---

## 10 · New content sections worth considering

| Route | Purpose | Effort |
|------|---------|--------|
| `/blog` | Long-form writing (huge SEO play) | L |
| `/writing` | Research papers / published analysis | M |
| `/talks` | Speaking engagements (if any) | S |
| `/reading` | Books, articles, papers worth recommending | M |
| `/faq` | Common recruiter questions (compensation expectations, notice period, remote/onsite preference, visa status) | S |
| `/timeline` | Interactive vertical career timeline | M |
| `/press` | Media mentions, interview features | S |
| `/colophon` | How the site is built (devs love these) | S |
| `/changelog` | Site update log | S |

---

## 11 · AI features (on-trend, signal-rich)

### P2 · "Ask Tati" chatbot · L

**What** — Vercel AI SDK + Anthropic Claude or OpenAI. System prompt
contains the full CV / project case studies. Visitor asks "What was your role at TWASCO?" and gets a real answer with citations to the case study pages.

**Where** — `app/api/chat/route.ts` (streaming), `components/AskWidget.tsx` (chat UI).

**Risk** — Hallucination. Constrain heavily with system prompt and provide a "Talk to the real Tati" fallback link.

### P3 · Personalized greeting based on referrer · S

**What** — When `document.referrer` includes `linkedin.com`, show "Hi from LinkedIn 👋". When from `github.com`, "Hi from GitHub". Tiny touch.

---

## 12 · Embeds for personality

| Idea | Notes |
|------|-------|
| Last 3 GitHub commits | GitHub REST API, no auth needed for public repos. |
| Currently playing Spotify | Spotify API requires OAuth — overkill unless Tati wants it. |
| Last book read (Hardcover / Goodreads) | Hardcover has a public GraphQL API; simpler than Goodreads. |
| Last.fm scrobble | Trivial XML feed, no auth. |
| Recent /now updates feed | Cheaper internal alternative — show last 3 /now snapshots if /now is converted to a CMS / multiple entries. |

All of these are P3 unless Tati specifically wants a piece of personality on display.

---

## 13 · Developer experience

### P1 · GitHub Actions CI on every PR · S

**What** — `.github/workflows/ci.yml` runs `npm run lint`, `tsc --noEmit`, `npm run build`. Fails the PR if any of them fails.

### P1 · Conventional commits + auto-generated CHANGELOG · S

**What** — Adopt Conventional Commits. Use `release-please` Action to auto-generate `CHANGELOG.md` and version tags.

### P2 · Husky + lint-staged pre-commit hook · S

**What** — Install `husky` + `lint-staged`. Run `eslint --fix` + `prettier --write` on staged files before each commit.

### P2 · Playwright e2e tests · L

**What** — Critical-path smoke tests: home loads, command palette opens, contact form submits, /projects filter works, terminal accepts commands. Run in CI.

### P3 · Storybook for component-level isolation · L

**What** — Storybook 8 with the Next.js framework adapter. Useful only if the component library grows past ~30 components.

---

## 14 · Things to deliberately *not* do

A short list, because saying no is design too.

- **Heavy 3D / WebGL hero** — burns LCP, ages badly, doesn't sell IT skills.
- **Auto-playing background music** — please.
- **Cookie consent banner unless GDPR-required** — Vercel's analytics doesn't fingerprint, so unless Tati adds a real tracker, no banner needed.
- **Newsletter modal popup** — universally hated. Just put a quiet `/subscribe` link in the footer if a newsletter ever exists.
- **Crypto / web3 buzzword integration** — adds noise, helps nothing.
- **AI-generated portrait** — the real one is better.
- **A second emoji-heavy hero variant** — keep it editorial.
- **`once: false` reveal animations** — they look like a bug to anyone scrolling back up. Use `once: true`.

## 15 · Lower-value items found by the v3 audit

Smaller than a roadmap entry, but each is a real (if minor) defect.

| Item | Where | Notes |
|------|-------|-------|
| `Nav` active-section observer ignores `#testimonials` and `#shell` | `components/Nav.tsx` | `navLinks` only lists 6 sections, so the shell/testimonials never highlight in the nav. Add them or accept the gap. |
| `MobileBottomNav` uses the same 6 sections | `components/MobileBottomNav.tsx` | Same root cause as above. |
| No `og:image` variants per route | `app/opengraph-image.tsx` | Every route inherits the home card. A per-case-study image built from `title`/`tagline` would improve share previews. |
| `radarData` is a second copy of the skills data | `components/RadarChart.tsx` | `skills` in `lib/content.ts` and the chart's 6 axes can drift. Derive the chart from `skills`. |
| `web` category is unreachable in `lib/content.ts` | `lib/content.ts`, `components/ProjectArt.tsx` | No project uses it, so `webMotif` and the category chip are dead until one does. |
| `.env.example` has no `NEXT_PUBLIC_SITE_URL` warning for the fallback | `lib/site.ts` | The `tatibaraka.vercel.app` fallback silently produces wrong canonicals. Consider throwing in production when unset. |
| No `/privacy` page | `ROADMAP.md §7` | Still listed as P2 in the security section below. |
| No RSS feed | `ROADMAP.md §1` | Still P2. |
| No `/blog` | `ROADMAP.md §1` | Still the single biggest SEO unlock (P0). |

---

## How to pick the next thing to work on

1. Look at real visitor behavior in Vercel Analytics (need traffic first).
2. If contact form is getting submissions → ship Turnstile (P1, security).
3. If /projects is the top-clicked page after home → ship project diagrams (P1, content).
4. If average time on page is <30s → ship /blog (P0, content) and reduce above-the-fold animation.
5. If recruiter feedback mentions "couldn't find your CV" → add a sticky CV button on every page (S effort).

In general: **don't add features in a vacuum.** Ship the current site, get
50 real visitors via LinkedIn / cold applications / referrals, then let the
data tell you what to build next.

---

*Document last updated alongside the v3 audit-and-fix commit. Bump the "last
updated" line at the top of this file when changes land.*

