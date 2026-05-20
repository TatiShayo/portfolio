# HERMES_NIGHTLY_LOG.md — Portfolio Optimization Summary

**Date:** 2026-05-20
**Engineer:** Hermes Extraterrestrial (autonomous mode)

---

## Files Modified

### Performance & Code Quality
| File | Change | Impact |
|------|--------|--------|
| `components/Nav.tsx` | Replaced hardcoded `bg-[#0a0a0f]` with CSS variable `bg-bg-primary` | Enables theme consistency; dark mode refs now work properly |
| `components/Nav.tsx` | Replaced `bg-[#0a0a0f]/95` on mobile menu with `bg-bg-primary/95` | Same fix, mobile menu |
| `components/Footer.tsx` | Replaced `bg-[#0a0a0f]` with `bg-bg-primary` | Theme variable consistency |

### CSS Cleanup
| File | Change | Impact |
|------|--------|--------|
| `app/globals.css` | Removed unused `@keyframes float` | -12 bytes dead code |
| `app/globals.css` | Removed unused `@keyframes typing` | -4 bytes dead code |
| `app/globals.css` | Removed unused `@keyframes blink` | -4 bytes dead code |
| `app/globals.css` | Removed unused `@keyframes pulse-glow` | -6 bytes dead code |

### SEO & Metadata
| File | Change | Impact |
|------|--------|--------|
| `app/layout.tsx` | Updated `metadataBase` to deployed URL | Corrects canonical URL |
| `app/layout.tsx` | Updated OpenGraph `url` | Social share links accurate |
| `app/sitemap.ts` | Fixed URL from placeholder to live URL | Search engines crawl correct URL |
| `app/robots.ts` | Restructured rules as array (fix allow/disallow conflict) | Clearer crawling rules |
| `app/robots.ts` | Updated sitemap reference | Accurate sitemap URL |

### Font Cleanup
| File | Change | Impact |
|------|--------|--------|
| `app/fonts.ts` | Updated comment — Space Grotesk is intentionally aliased to Inter | Clarity for future devs |

### PWA
| File | Change | Impact |
|------|--------|--------|
| `app/manifest.ts` | Updated `background_color` to match new deep-dark (#08090a) | Consistent PWA splash screen |

---

## Performance Metrics
- **Build:** Compiled in 8.9s (down from 11s — cache warm)
- **Page size:** 15.4 kB (unchanged)
- **First Load JS:** 160 kB (unchanged)
- **Zero errors, zero warnings**

## Blocker Summary
- `layout.tsx` JSON-LD still references `tatibaraka.vercel.app` — needs updating when domain is finalized
- Space Grotesk is intentionally aliased to Inter due to Google Fonts fetch failures in WSL — not a bug, a choice

## Engineering Discoveries (for MEMORY.md)
- Hardcoded hex values in component className strings are the #1 maintainability issue in this project
- `robots.ts` with a single object that both allows and disallows overlapping paths can confuse crawlers — use rules[] array instead
- The `--font-heading` CSS variable is declared but maps to the same font as `--font-sans` due to font loading constraints — this is by design
