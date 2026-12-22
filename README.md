# Fruit Counter — Fresh Indian Fruit Market

<p align="center">
  <img src="./public/images/logo.webp" alt="Fruit Counter Logo" width="120" />
</p>

An interactive, responsive Indian fruit-ordering web application built with **React 18, TypeScript, Vite, Tailwind CSS v4, Three.js (WebGL), and Framer Motion**, complete with a portfolio-grade Design System, WCAG 2.1 contrast audit, UX Case Study, PRD, and developer handoff specs in [`docs/`](./docs/).

---

## Highlights & Features

- **Sign-In-First Experience** — Editorial split-screen authentication (`Email & Password`, simulated Indian **Mobile OTP `+91`**, **Create account** with password strength meter, **Google (Demo)**, **Try demo user**, or **Browse as guest**), paired with a live 3D fruit showcase switcher.
- **Shimmer Skeleton Transition** — Warm-cream editorial skeleton screen bridges sign-in to the full marketplace smoothly.
- **Unified Home Market** — Auto-advancing **Hero Carousel** (Featured Pick, Mandi Deals up to 22% OFF, GI-Tagged Alphonso 3D, Citrus Peak), **Today’s Best Deals** drag-scroll strip, and **all 30 Indian fruits** with live search (English / Hindi / State), category filters, `Peak Now` / `GI Tagged` toggles, inline unit switcher (`1 pc` / `500 g` / `1 kg`), and sorting.
- **Real Photos & Cut / Sliced Previews** — 38 local high-resolution fruit photos covering all 30 Indian fruits plus **inside-cut cross-section previews** for Strawberry, Pineapple, Banana, Orange, Lime, Pomegranate, Kiwi, and Jackfruit.
- **Real-Time 3D Fruit Viewer (`Three.js`)** — Procedural WebGL 3D models with generated PBR bump/color textures, studio lighting, 360° orbit drag, zoom, auto-spin toggle, and reset controls — available on Home, Fruit Detail (`Whole / Cut / 3D Live`), Catalog 3D Modal, and the Rotary Dialer.
- **Bottom Half-Circle Rotary Fruit Dialer Navigation** — Fixed bottom arc containing all 30 fruits with smooth `requestAnimationFrame` inertia, drag/wheel/button spinning, dashed connector beam, drawn-out **Present Fruit Card** (`Add to Cart`, `Order Now`, `Open`), 4-slide **Preview Carousel Overlay** (`Whole · Cut View · 3D Live · Stats`), `Hide / Open` toggle, and **drag-or-throw upward onto the screen to open any fruit's full detail page**.
- **Drag-to-Scroll Sections & Hidden Scrollbars** — Smooth custom pointer drag-scrolling across horizontal carousels and filter rails with zero ugly scrollbars.
- **Cart Drawer, Checkout & Demo Payment Process** — Items grouped by fruit, `₹499` free delivery bar, Indian delivery address validation + sample Mumbai address, delivery slots, promo codes (`FIRST50`, `FRESH10`, `MANGO20`, `ORCHARD75`), simulated **UPI (ID & QR)**, **Card (live preview)**, **Net Banking**, and **Cash on Delivery**, printable receipt, and live **Order Tracking** with 1-click reorder.

> **Note:** Payments and authentication are simulated locally in `localStorage` for demonstration purposes — no real charges, emails, or OTP SMS messages are sent.

---

## Project Structure

```text
├── public/images/              # 38 local whole/cut fruit photos + Fruit Counter logo
├── src/
│   ├── components/             # RotaryFruitDialer, Fruit3DViewer, HomeMarketView, CheckoutFlow, AuthPage, etc.
│   ├── data/                   # 30 Indian fruits catalog, deals overlay & coupons
│   ├── hooks/                  # useDragScroll pointer drag helper
│   ├── types.ts                # Shared TypeScript interfaces
│   └── App.tsx                 # Central app state & localStorage persistence
├── fruit counter images/       # 21 crisp 1440×900 desktop screen captures
└── docs/                       # Complete UI/UX Design System, Case Study, PRD & Specs
    ├── 01-design-system/       # W3C tokens, CSS variables, WCAG audit, typography, motion, components
    ├── 02-case-study/          # UX case study, personas, competitive matrix & live QA log
    └── 03-product-specs/       # PRD, Mermaid flows, screen specs, copy guide & handoff checklist
```

---

## Getting Started

```bash
npm install
npm run dev
```

For testing on mobile over the same Wi-Fi network:

```bash
npm run dev -- --host
```

To create a production build:

```bash
npm run build
npm run preview
```
