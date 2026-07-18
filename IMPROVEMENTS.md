# IMPROVEMENTS — audit results & master upgrade plan

*Last updated: 2026-07-07.*

This document complements [ROADMAP.md](./ROADMAP.md) (the long-term backlog).
It records **what was audited and fixed on 2026-07-07**, what remains from
`implementation_plan.md`, and everything new found during the audit — repo
hygiene, CV/brand improvements, and a prioritized "do next" list.

---

## 1 · Shipped in the 2026-07-07 audit pass

### Bugs fixed
| Fix | File(s) | Impact |
|-----|---------|--------|
| Circular CSS variable references in `@theme` (`--color-x: var(--color-x)`) — tokens now alias `--theme-*` | `app/globals.css` | Design tokens actually resolve; theme switching is reliable |
| Portrait double-download — manual `<link rel="preload">` fetched the raw JPEG *and* `next/image` fetched its optimized copy | `app/layout.tsx` | Every visitor saved ~21 KB + one request on first paint |
| Dead Google Fonts preconnects (fonts are self-hosted via `next/font`) | `app/layout.tsx` | Two wasted DNS/TLS connections removed |
| JSON Resume hardcoded `tatibaraka.vercel.app` in 4 places instead of `SITE_URL` | `app/api/resume.json/route.ts` | Custom domain won't ship stale URLs |
| Keyboard shortcuts hijacked browser combos (`Ctrl+1` tab switching, etc.) | `components/KeyboardShortcuts.tsx` | Modifier combos now pass through to the browser |

### Security patches
| Patch | File(s) |
|-------|---------|
| CSP tightened — removed `fonts.googleapis.com` from `style-src` and `fonts.gstatic.com` from `font-src` (unused origins = smaller attack surface) | `next.config.ts` |
| `window.open(..., '_blank')` × 4 now passes `'noopener,noreferrer'` (reverse-tabnabbing) | `components/CommandPalette.tsx` |
| New `JsonLd` component escapes `<` in structured data to prevent `</script>` breakout | `components/JsonLd.tsx` |
| Security headers skipped in `NODE_ENV=development` so local dev isn't fighting HSTS/CSP | `next.config.ts` |

### Accessibility
- **Tertiary text contrast now passes WCAG AA**: light `#999999 → #6b6b6b`
  (~2.8:1 → ~4.9:1 on `#faf8f5`), dark `#555555 → #8a8a8a` (~2.6:1 → ~5.7:1
  on `#0c0c0c`) while keeping tertiary dimmer than secondary in both themes.
- **`?` shortcuts cheat-sheet modal** (`components/ShortcutsHelp.tsx`) —
  standard convention on dev-facing sites; Esc/backdrop closes.

### SEO (P0 items from ROADMAP §4 — done)
- `lib/schema.ts` + `components/JsonLd.tsx` — shared JSON-LD builders.
- **BreadcrumbList** schema on `/projects`, `/projects/[slug]`, `/now`,
  `/uses`, `/cv`.
- **Article** schema on every project case study.
- **CollectionPage + ItemList** schema on `/projects`.

### Features (from `implementation_plan.md` + ROADMAP §9)
- **Dual-row marquee** — second row scrolls left-to-right with the services
  item set (`MarqueeTicker` grew `direction` + `className` props).
- **Time-of-day greeting** in the Hero — "Habari ya asubuhi · Good morning" /
  mchana / jioni by Nairobi hour; falls back to "Karibu · Welcome" pre-hydration
  and at night.

### Design refinement pass (same day, third batch)

Judgment call: the editorial/brutalist identity is strong — refined it rather
than redesigning. Backup of the pre-refinement design: branch
`backup/design-v3` + tag `v3-pre-refine`.

- **Color temperature harmony (light theme)** — warm paper background now
  pairs with a warm stone ink scale (`#1c1917` / `#57534e` / `#6e6862`)
  instead of pure neutral grays; mixed temperatures read as grime.
- **Accent now passes WCAG AA as text** — light accent moved emerald-600 →
  emerald-700 (`#059669` → `#047857`): 3.6:1 → 5.2:1 on paper. Hover →
  emerald-800. Manifest `theme_color` updated to match.
- **Dark selection contrast fixed** — white-on-mint was ~1.8:1; selection
  ink is now per-theme via `--selection-fg` (dark ink on mint in dark mode).
- **Dark card elevation** — card `#131313` → `#141414`, elevated → `#1c1c1c`
  so surfaces separate from the page without leaning on borders alone.
- **Craft details** — `scrollbar-gutter: stable` (no layout shift),
  Firefox `scrollbar-color` (guarded so Chromium keeps webkit styling),
  `accent-color` for native form controls, `-webkit-tap-highlight-color`
  removal, `text-wrap: balance` on headings / `pretty` on prose,
  `prefers-contrast: more` overrides for both themes.
- Verified already present (no work needed): Nav scrollspy with animated
  indicator, branded 404 with terminal block, error boundary with
  reset + digest, `app/loading.tsx`.

### Interactivity pass (same day, second batch)
- **Terminal v3** (`components/Terminal.tsx`):
  - Pipes — `skills | grep -i network | wc -l` (grep/head/tail/wc filters).
  - `cowsay <text>`, `top` (fake process list), `vim`/`nano`/`emacs` exit gag.
  - `term-theme <default|amber|green|white>` — retro phosphor palettes,
    persisted in `localStorage` (`tati-terminal-theme-v1`), Tab-completable.
- **Generative project art** (`components/ProjectArt.tsx`) — deterministic
  seeded SVG per project slug with a motif per category (network graph,
  document lines, ticket grid, bar chart, browser wireframe). Rendered on
  featured/regular project cards and as the case-study hero. Partially
  substitutes for the missing screenshots (ROADMAP §2 P3 idea).
- **/projects filters** — status chips and multi-select tag chips (sorted by
  frequency, top 12), AND-combined with category; reset button + smarter
  empty state (ROADMAP §2 P2).

---

## 2 · Remaining from `implementation_plan.md` (blocked on assets)

The two big sample.html features need **real project screenshots** before they
add value. Building them with placeholders would *lower* perceived quality.

| Item | Blocker | Next step |
|------|---------|-----------|
| `PortfolioShowcase.tsx` — tall image cards, hover-scroll, 3D tilt, lightbox | No project screenshots exist (`public/images/` has only the portrait) | Capture/generate 4–6 screenshots (runbook table, network diagram, folder taxonomy, this site) into `public/images/projects/<slug>/`, then build the grid |
| `PortfolioSlider.tsx` — auto-scrolling bottom carousel | Same | Same assets; build after the showcase |
| Open question from the plan (replace vs. supplement `Projects.tsx`) | — | Recommendation: **Option A — keep both.** The case-study cards carry the credibility; the showcase is visual dessert |

Once these ship, delete `sample.html` and `implementation_plan.md` from the repo.

---

## 3 · Repo hygiene (new findings — quick wins, do these next)

1. **Remove `cv website.mp4` (1 MB) from git.** A committed screen recording
   bloats every clone. `git rm --cached "cv website.mp4"` + add to `.gitignore`
   (keep the file locally if you need it).
2. **Remove `HERMES_PLAN.md`, `HERMES_NIGHTLY_LOG.md`, `.iter-counter`** —
   internal agent-session artifacts committed to the repo. Delete or gitignore.
3. **Rename the CV PDF** from `TATI BARAKA SHAYO CV.pdf` to
   `tati-baraka-shayo-cv.pdf`. Spaces become `%20` in URLs — ugly in link
   previews and some ATS scrapers mangle them. Update references in
   `Hero.tsx`, `cv/page.tsx`, `CommandPalette.tsx`, `CvModal.tsx`, `lib/content.ts`.
4. **Add a `.gitattributes`** with `* text=auto eol=lf` — kills the
   LF/CRLF warning noise on Windows and keeps the repo consistent.
5. **ESLint is not actually installed.** `package.json` has `"lint": "next lint"`
   but there is no ESLint config or dependency — the script would prompt
   interactively. Add `eslint` + `eslint-config-next` and a flat config, then
   wire into CI.
6. **Add a `typecheck` script**: `"typecheck": "tsc --noEmit"`.
7. `tsconfig.tsbuildinfo` is committed noise — gitignore it.

---

## 4 · CV & personal-brand improvements (content, not code)

The site is technically strong; the biggest remaining lever is **content
credibility**. In rough order of impact:

1. **Quantify every CV bullet.** "Resolved tickets" → "Resolved 95% of ~40
   weekly tickets within SLA". Numbers already exist in the case studies —
   mirror them in the PDF CV and `/cv`.
2. **One CV page per audience.** Keep the ATS plain-text `/cv` generic, but
   maintain two PDF variants: *IT Support / NetOps* (leads with CCNA, ticket
   metrics, runbooks) and *Research & Technical Writing* (leads with research
   engagements, writing samples). Link the right one contextually.
3. **Get the GitHub profile real.** The site links to `github.com/tatibaraka`
   everywhere (JSON-LD, palette, console easter egg). If that profile is
   empty or 404s, it actively hurts. Pin this portfolio repo + 2–3 small real
   repos (a runbook template, a network-lab writeup, a script collection).
4. **LinkedIn ↔ site parity.** Same headline, same portrait, same metrics.
   Recruiters cross-check; mismatches read as staleness.
5. **Write the 3 blog posts** (ROADMAP §1 P0). The topics are already
   scoped there; each doubles as a work sample for research-writing clients.
6. **Ask TWASCO / Oxygène contacts for 2-line written testimonials** with
   name + role. Real attributed quotes beat anonymous ones; the Testimonials
   section is already built for it.
7. **Add a professional email on your own domain** once the domain is bought
   (ROADMAP §0) — `hello@tatibaraka.com` on the CV signals seriousness.

---

## 5 · Prioritized "do next" list (code)

Pulled from ROADMAP with audit-informed priority. P0 SEO schema is **done** (§1).

| # | Item | Priority | Effort | Ref |
|---|------|----------|--------|-----|
| 1 | Repo hygiene batch (§3 above) | P0 | S | — |
| 2 | Project screenshots → unblocks showcase + slider (§2) | P0 | M | implementation_plan.md |
| 3 | GitHub Actions CI: lint + typecheck + build on every push | P1 | S | ROADMAP §13 |
| 4 | Multi-size favicon set + Apple touch icons (PNG 16/32/180/192/512) | P1 | S | ROADMAP §9 |
| 5 | Cloudflare Turnstile on the contact form | P1 | M | ROADMAP §7 |
| 6 | Nonce-based CSP via middleware (drops `'unsafe-inline'` from `script-src`) | P1 | M | ROADMAP §7 |
| 7 | `/blog` with 3 posts (MDX) | P0-content | L | ROADMAP §1 |
| 8 | Sentry error reporting | P1 | S | ROADMAP §8 |
| 9 | Lighthouse CI with 90/95/95/95 thresholds | P1 | S | ROADMAP §8 |
| 10 | Convert portrait to AVIF/WebP source files | P2 | S | ROADMAP §5 |
| 11 | Measure dropping Lenis (~15 kB) for native smooth scroll | P2 | S | ROADMAP §5 |
| 12 | Terminal: pipes (`skills \| grep net`), `whisper`, term themes | P2 | M | ROADMAP §3 |
| 13 | RSS feed for /now (+ blog when it exists) | P2 | M | ROADMAP §4 |
| 14 | axe-core + Playwright a11y tests in CI | P2 | M | ROADMAP §6 |

Everything else (embeds, AI chatbot, extra pages) stays in ROADMAP — revisit
after real traffic data, per ROADMAP's own "how to pick" rule.

---

## 6 · Verification

- `tsc --noEmit` — clean.
- `next build` — clean (all routes compile; sitemap/robots/OG generation OK).
- Manual checks: dual marquee rows scroll in opposite directions; `?` opens
  the cheat sheet and Esc closes it; greeting matches Nairobi time-of-day;
  JSON-LD validates (paste any sub-page URL into
  https://search.google.com/test/rich-results after deploy).
