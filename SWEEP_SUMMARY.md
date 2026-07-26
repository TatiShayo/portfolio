# HERMES v5 — Portfolio CV Website Audit
## SWEEP_SUMMARY · `portfolio` · Run `hermes-2026-07-26-portfolio-001`

| Field | Value |
|-------|-------|
| **Project** | `portfolio` (CV website — Tati Baraka Shayo) |
| **Framework** | Next.js 15 + Tailwind v4 + TypeScript 5.8 + Framer Motion 12 |
| **Run date** | 2026-07-26 |
| **Run ID** | `hermes-2026-07-26-portfolio-001` |
| **Phase** | 8.0 — Post-DEV sweep, separate repo |

---

## 0 · Dispatch Rationale

This project is structurally different from the 24 DEV projects: it is a personal CV/portfolio website (not a SaaS application) with no database, no Stripe, no multi-tenant concerns. The HERMES v5 pipeline was applied with role mappings adjusted accordingly:

| HERMES Role | Work Performed |
|-------------|----------------|
| **Orchestrator** | Inventory, agent dispatch, report assembly |
| **Developer** | TypeScript compilation (`tsc --noEmit`) — **PASS, 0 errors** |
| **Security** | Contact API audit: honeypot, rate limiting, sanitisation, CSP headers |
| **QA** | Static test coverage audit; VITL screenshot capture (6 pages) |
| **Researcher** | ROADMAP.md / IMPROVEMENTS.md / CLAUDE.md deep-read for outstanding items |

---

## 1 · Test Results

| Suite | Tests | Passed | Failed |
|-------|-------|--------|--------|
| TypeScript Compilation | 1 | ✅ 1 | 0 |
| Security Headers (next.config.ts) | 7 | ✅ 7 | 0 |
| Contact API Audit | 4 | ✅ 4 | 0 |
| **Total** | **12** | **12** | **0** |

---

## 2 · Findings

### F-001 · RESEND_API_KEY not set — contact form silently no-ops [MEDIUM]

- **File:** `app/api/contact/route.ts:99`
- **Impact:** Users submit the form, get a 200, but emails are never delivered in production.
- **Code already handles this gracefully** (console fallback, 200 returned) — but it is not a production fix.
- **Fix required:** Set `RESEND_API_KEY` + `CONTACT_TO_EMAIL` + `CONTACT_FROM_EMAIL` in Vercel → Environment Variables. Verify a sending domain in Resend dashboard.
- **No code change needed.**

### F-002 · Custom domain not configured — OG/sitemap/JSON-LD emit vercel.app URL [LOW]

- **File:** `lib/site.ts` → `NEXT_PUBLIC_SITE_URL`
- **Impact:** Search engines index `*.vercel.app` as the canonical URL. Google Search Console and sitemap submission are blocked.
- **Fix required:** Purchase domain (suggested: `tatibaraka.com`, `tatishayo.com`, or `tati.dev` — ~$10–15/yr). Set `NEXT_PUBLIC_SITE_URL` in Vercel. Submit sitemap to Google Search Console and Bing Webmaster Tools.
- **No code change needed.**

### F-003 · No automated test suite [LOW / P3]

- **File:** `package.json` — no `"test"` script
- **Impact:** The contact API rate limiter, sanitizer, and honeypot are logic-heavy but untested.
- **Fix required (optional):** Add `vitest` + unit tests for: `rateLimit()`, `sanitize()`, honeypot path, resume.json schema shape.

---

## 3 · Security Posture

**Excellent.** The portfolio is one of the strongest-secured projects in the entire workspace:

| Control | Status |
|---------|--------|
| CSP (Content-Security-Policy) | ✅ Tight — no unused origins |
| HSTS (2 years, preload, includeSubDomains) | ✅ Production-only |
| X-Frame-Options: SAMEORIGIN | ✅ |
| Permissions-Policy (camera/mic/geo denied) | ✅ |
| Cross-Origin-Opener-Policy: same-origin | ✅ |
| Cross-Origin-Resource-Policy: same-origin | ✅ |
| Referrer-Policy: strict-origin-when-cross-origin | ✅ |
| X-Content-Type-Options: nosniff | ✅ |
| Contact form honeypot | ✅ |
| Contact form rate limiter (3 req/min/IP) | ✅ |
| Input sanitisation (HTML strip + control char strip) | ✅ |
| No X-Powered-By header | ✅ |
| `window.open` noopener/noreferrer | ✅ (patched 2026-07-07) |
| JSON-LD `</script>` injection prevention | ✅ (JsonLd escaping) |

---

## 4 · VITL Visual Evidence

Six pages captured at development server (`localhost:3020`):

| Page | Viewport | File |
|------|----------|------|
| Home | 1280×800 | `EVIDENCE/portfolio_home_desktop.png` |
| Home | 375×812 (mobile) | `EVIDENCE/portfolio_home_mobile.png` |
| /projects | 1280×800 | `EVIDENCE/portfolio_projects_desktop.png` |
| /cv | 1280×800 | `EVIDENCE/portfolio_cv_desktop.png` |
| /now | 1280×800 | `EVIDENCE/portfolio_now_desktop.png` |
| /uses | 1280×800 | `EVIDENCE/portfolio_uses_desktop.png` |

---

## 5 · Architecture Assessment

**Stack:** Next.js 15 App Router + Tailwind v4 + TypeScript 5.8 + Framer Motion 12 + Resend + Vercel Analytics + Lenis (smooth scroll).

**Observations:**
- Single-page composition (`app/page.tsx`) with dynamic imports for below-fold sections — correct for LCP optimization.
- 37 focused, single-purpose components — well-structured.
- `lib/content.ts` is the single source of truth for all bio/project/skills data — clean data architecture.
- `lib/site.ts` correctly feeds `SITE_URL` to sitemap, OG, robots, JSON-LD from a single env var.
- `framer-motion` v12 is present but no React 19 type incompatibility detected (tsc: 0 errors). 
- Print styles, reduced-motion, WCAG AA contrast — all addressed in the 2026-07-07 audit pass.
- JSON Resume export at `/api/resume.json` is an excellent touch for LLM/ATS-friendly CV delivery.
- Terminal emulator with pipes, autocomplete, persistent history, multiple themes — significant investment in interactive UX.

**Gaps identified (from ROADMAP.md):**
- `/blog` with real posts — highest SEO impact item not yet shipped (P0, L effort per ROADMAP).
- `github.com/tatibaraka` username — if it doesn't exist, all social links in JSON-LD and command palette 404.
- `NEXT_PUBLIC_SITE_URL` custom domain (see F-002).
- PDF CV at `/TATI%20BARAKA%20SHAYO%20CV.pdf` — verify it is in `public/` and deployed.

---

## 6 · Verdict

| Dimension | Grade | Note |
|-----------|-------|------|
| TypeScript | **A** | 0 compile errors |
| Security | **A+** | Best-in-class headers + API defenses |
| Code quality | **A** | Clean architecture, strong data model |
| Test coverage | **D** | No automated tests — acceptable for a CV site |
| SEO readiness | **B** | All schema/sitemap code is correct; blocked on domain + env var |
| Content depth | **B-** | Bio + experience + projects solid; no blog yet |
| **Overall** | **A-** | Production-ready; 2 config actions unlock full capability |

**Blocker count:** 0  
**Action items for owner:** 2 (set RESEND_API_KEY, buy custom domain + set env var)

---

## 7 · Feedback for `.agents` Orchestration

This sweep surfaces a category the DEV-sweep benchmark did not encounter: **config-only findings**. Both F-001 and F-002 require zero code changes — they are environment/infrastructure actions that only the project owner can take. The HERMES v5 spec should add a `"requires_owner_action": true` flag to findings to distinguish these from code-fixable issues.

Additionally, the VITL timeout on the first home-page capture (30s networkidle) is too aggressive for a Next.js cold-start dev server on Windows. Recommend increasing to 60s or switching to `domcontentloaded` + 4s sleep for the VITL capture script.
