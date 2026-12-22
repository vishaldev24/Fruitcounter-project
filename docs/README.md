# Project Fruit Counter — Complete UI/UX Portfolio, Design System & Specs

A comprehensive, developer-handoff-ready product design package for **Fruit Counter** — an editorial Indian fresh fruit ordering web application featuring dynamic per-fruit color theming, **30 authentic Indian fruits priced in INR (`₹`)**, **real-time Three.js 3D inspection**, **UPI/Card/Net Banking/COD demo checkout**, **live order tracking**, and **Mobile OTP / Email authentication**.

> **Live App Codebase:** `C:\Users\visha\.gemini\antigravity\scratch\fruit-counter`  
> **Local Preview:** `http://localhost:5173` (when dev server is running)

---

## Folder Structure & Navigation

### `01-design-system/` — Foundations, Tokens & Component Library
- **[`design-tokens.json`](./01-design-system/design-tokens.json)** — W3C Design Tokens format (colors, per-fruit palettes, typography, spacing, radii, shadows, motion, breakpoints, z-index).
- **[`tokens.css`](./01-design-system/tokens.css)** — Ready-to-use CSS custom properties stylesheet + `[data-fruit="..."]` theme overrides.
- **[`color-theory-and-accessibility.md`](./01-design-system/color-theory-and-accessibility.md)** — Color psychology, 60–30–10 rule, dynamic fruit-theming formula, and **mathematically computed WCAG 2.1 AA/AAA contrast audit**.
- **[`typography-spacing-and-grid.md`](./01-design-system/typography-spacing-and-grid.md)** — Font pairing rationale (`Cormorant Garamond` / `Playfair Display` + `Plus Jakarta Sans` + `IBM Plex Mono`), modular scale, 4px/8px rhythm, responsive grid, radii & elevation.
- **[`motion-and-3d-guidelines.md`](./01-design-system/motion-and-3d-guidelines.md)** — Framer Motion spring physics, easing curves, micro-interactions, and Three.js WebGL lighting/material/disposal specs.
- **[`components-inventory.md`](./01-design-system/components-inventory.md)** — Complete anatomy, variants, states, and rules for all 23 UI components + iconography standard.

### `02-case-study/` — Product Story, Research & QA Iterations
- **[`ux-case-study.md`](./02-case-study/ux-case-study.md)** — Full portfolio case study (Summary, Problem, KPIs, Direction, Key Solutions, QA Iterations, Roadmap).
- **[`user-research-and-personas.md`](./02-case-study/user-research-and-personas.md)** — Indian grocery pain points, competitive matrix (Blinkit / Zepto / BigBasket vs. Fruit Counter), 3 personas, and HMW statements.
- **[`usability-testing-and-qa-log.md`](./02-case-study/usability-testing-and-qa-log.md)** — Live browser QA verification log, real bugs fixed (`QA-01`–`QA-06`), and moderated usability test script.

### `03-product-specs/` — PRD, Flows, Annotations & Engineering Handoff
- **[`prd-product-requirements.md`](./03-product-specs/prd-product-requirements.md)** — Vision, P0/P1/P2 scope, business rules (pricing, delivery fees, promo codes, Indian validation regex), NFRs, and analytics event schema.
- **[`information-architecture-and-flows.md`](./03-product-specs/information-architecture-and-flows.md)** — Mermaid sitemap, shopping/checkout flow, auth/OTP flow, order status state machine, and `localStorage` schema.
- **[`screen-by-screen-specs.md`](./03-product-specs/screen-by-screen-specs.md)** — Detailed spec table mapping every screen (`01`–`21`) to its goal, CTAs, and responsive rules.
- **[`interaction-and-copy-guide.md`](./03-product-specs/interaction-and-copy-guide.md)** — Voice & tone, INR/unit formatting conventions, and complete microcopy deck.
- **[`developer-handoff-checklist.md`](./03-product-specs/developer-handoff-checklist.md)** — Asset optimization, A11y checklist, code-splitting tips, and Demo → Production backend mapping.

### `04-screens/` — High-Resolution Screen Gallery (`1440×900`)
- All **21 clean desktop PNG captures** (`01-home-screen.png` → `21-profile-drawer.png`) + [`README.md`](./04-screens/README.md) — ready to drag straight into **Stitch**, **Figma**, **Notion**, or **Behance**.
