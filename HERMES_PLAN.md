# HERMES_PLAN.md — Portfolio Optimization

## Scan Results

### Issues Found:

1. **Hardcoded bg colors** — `Nav.tsx` uses `bg-[#0a0a0f]/80` and `bg-[#0a0a0f]/95` instead of `bg-bg-primary/80`. `Footer.tsx` uses `bg-[#0a0a0f]`.

2. **robots.ts conflict** — Allows `/api/contact` but also disallows `/api/`. Narrower `disallow: '/api/'` may override the allow.

3. **Sitemap URL hardcoded** — `https://tatibaraka.vercel.app` doesn't match deployed URL.

4. **font-features not inherited** — Only on `html`, not propagated via `body`.

5. **Space Grotesk unused** — `fonts.ts` aliases Space Grotesk to Inter — the CSS variable points to a font never loaded. Clean up.

6. **ScrollProgress z-[60]** — Inconsistent z-index system (nav is z-50).

7. **Error page** — Could suppress error details for production.

8. **No `<main>` semantic wrapper** in page.tsx about section — sections are direct children of a generic `<main>`.

9. **Missing semantic HTML** — Some sections use generic `<div>` wrappers.

### Optimization Passes (in order):

1. Fix hardcoded bg colors → use CSS variables
2. Clean up fonts.ts (remove dead Space Grotesk reference)
3. Fix robots.ts allow/disallow conflict
4. Update metadataBase/sitemap URL
5. Remove unused animations (float, typing, blink keyframes)
6. Add semantic `<main>` wrapper refinement
7. Fix z-index consistency
8. Build test + deploy
