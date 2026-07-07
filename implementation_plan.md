# Portfolio Enhancement — Adopting sample.html Features

## Goal
Extract the best interactive patterns from `sample.html` and apply them to the existing Next.js portfolio (Tati Baraka Shayo), keeping the current dark/light editorial theme intact.

## Key Features from sample.html to adopt

| Sample Feature | Portfolio Mapping |
|---|---|
| **Portfolio grid** — 4-col with hover-scroll images + 3D tilt + "View Project" slide-up overlay + lightbox | Replace / upgrade `Projects.tsx` with a new "showcase" section that has tall image cards, hover-scroll, tilt, and click-to-view |
| **Bottom portfolio slider** — auto-scrolling looping carousel of project screenshots | New `PortfolioSlider.tsx` component below Projects section |
| **Services marquee (dual-row RTL + LTR)** — already partially present via `MarqueeTicker.tsx` | Upgrade `MarqueeTicker` or add a second row going the opposite direction |
| **Reveal-on-scroll** — staggered fade+translateY animations | Already present via framer-motion; enhance existing sections |
| **Animated stat counters** — count-up animation triggered when in view | Already present in `StatsCounter.tsx` — verify it uses in-view trigger |
| **Scroll progress bar** | Already present in `ScrollProgress.tsx` |
| **Magnetic buttons** | Already in `MagneticButton.tsx` — ensure applied consistently |

## Proposed Changes

---

### 1. New: `PortfolioShowcase.tsx` — The "Our Portfolio" section from sample.html

#### [NEW] `components/PortfolioShowcase.tsx`
- 4-column grid (responsive: 2-col tablet, 1-col mobile)
- Each card: tall image frame (420px), hover-scroll image upward (translateY -55%), 3D perspective tilt on mouse move, "View Project" label slides up from bottom on hover
- Click opens a lightbox (`<dialog>`) with next/prev navigation
- Uses actual project screenshots (generated images) — no placeholders
- Adapted to the portfolio's green accent (`--color-accent`) and brutalist card system
- Section title matches portfolio heading style

#### [MODIFY] `app/page.tsx`
- Add `<PortfolioShowcase />` after `<Projects />` (the existing horizontal card scroller stays as "Featured Projects")
- Or replace `<Projects />` entirely — **user to confirm preference** (see open questions)

---

### 2. Upgrade: `PortfolioSlider.tsx` — Bottom auto-scroll carousel

#### [NEW] `components/PortfolioSlider.tsx`
- Full-width background in accent color (green or dark)
- Dual-track loop carousel (draggable, auto-scroll, arrow navigation)
- Shows project screenshot images (tall card format like sample)
- Pure CSS + requestAnimationFrame loop — no dependency added

#### [MODIFY] `app/page.tsx`
- Add `<PortfolioSlider />` below the showcase section

---

### 3. Upgrade: Dual-row Marquee Ticker

#### [MODIFY] `components/MarqueeTicker.tsx`
- Add a second row scrolling in the opposite direction (LTR)
- Second row items: `'IT Support', 'Network Admin', 'Research & Writing', 'Cisco CCNA', 'Technical Documentation', 'Problem Solver'`

---

### 4. CSS Enhancements in `globals.css`

- Add `.port-frame` hover-scroll image animation
- Add lightbox dialog styles
- Add portfolio grid layout
- All scoped to portfolio's existing CSS variable system (no hardcoded colors)

---

## Open Questions

> [!IMPORTANT]
> **Replace or supplement the existing Projects section?**
> The existing `Projects.tsx` is a horizontal card scroller with case study links. The new `PortfolioShowcase.tsx` shows tall image cards with a lightbox (image-focused).
> Options:
> - **A** – Keep both: `Projects.tsx` (case studies) + `PortfolioShowcase.tsx` (visual showcase)
> - **B** – Replace `Projects.tsx` with the upgraded showcase style

## Verification Plan
- Run `npm run dev` and visually verify all sections
- Test hover scroll, 3D tilt, and lightbox on the portfolio grid
- Test drag + auto-scroll on the bottom slider
- Test responsive breakpoints
