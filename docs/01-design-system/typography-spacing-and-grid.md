# Typography, Spacing & Grid System

## 1. Font Pairing Rationale
Fruit Counter intentionally pairs **three distinct typographic voices** — creating an editorial farmers-market magazine aesthetic rather than a generic utility grocery app:

| Role | Typeface | Weight(s) | Why It Was Chosen |
|---|---|---|---|
| **Display / Editorial** | `Cormorant Garamond` (fallback: `Playfair Display`, Georgia) | `400`, `500` | Tall, refined, high-contrast strokes evoke artisanal print catalogs and culinary monographs — making a ₹15 strawberry feel coveted and curated. |
| **Brand Wordmark** | `Playfair Display` | `400`–`500`, `400 Italic` (monogram `F`) | Stronger horizontal proportions give the sticky header logo instant legibility at 18–22px. |
| **Body & UI Controls** | `Plus Jakarta Sans` | `400`, `500`, `600`, `700` | Friendly geometric sans with crisp numerals (`tabular-nums`) for prices, steppers, forms, and long-form nutrition facts. |
| **Eyebrows & Metadata** | `IBM Plex Mono` | `400`, `500` | Wide-tracked uppercase monospace (`0.14em`) brings market-crate stamping precision (`04 / 30 • CITRUS`, `PRICES IN INR`). |

---

## 2. Type Scale

| Token | Desktop | Tablet | Mobile | Line Height | Tracking | Weight | Usage |
|---|---|---|---|---|---|---|---|
| `displayHero` | `84px` | `74px` | `56px` | `0.96` | `-0.025em` | `400` | Home hero: *"Find your fresh pick."* |
| `displayFruit` | `74px` | `68px` | `54px` | `0.98` | `-0.025em` | `400` | Fruit detail H1: *"Strawberry"* |
| `displayDrawer` | `46px` | `42px` | `38px` | `1.00` | `-0.025em` | `400` | Cart / Orders drawer title |
| `headingSection` | `32px` | `30px` | `28px` | `1.15` | `-0.015em` | `500` | *"Explore the fruit shelf"* |
| `headingCard` | `26px` | `24px` | `22px` | `1.08` | `-0.01em` | `500` | Catalog card fruit names |
| `priceHero` | `40px` | `38px` | `36px` | `1.10` | `-0.02em` | `500` | `₹18` per piece |
| `bodyLarge` | `18px` | `17px` | `16.5px` | `1.60` | `0` | `400` | Hero subtitle & fruit descriptions |
| `body` | `14.5px` | `14.5px` | `14px` | `1.55` | `0` | `400` | Did you know copy, cart subtitle, forms |
| `bodySmall` | `13px` | `13px` | `12.5px` | `1.45` | `0` | `400` | Nutrition facts, benefits, order items |
| `labelEyebrow` | `11px` | `11px` | `10.5px` | `1.20` | `+0.14em` | `500` | Uppercase section eyebrows |
| `labelMicro` | `9.5px` | `9.5px` | `9.5px` | `1.20` | `+0.14em` | `500` | Card indices (`01`), unit hints |

> **Numeric Rule:** Always apply `tabular-nums` on cart subtotals, quantity steppers, order totals, and live OTP/card previews so numbers never jitter when incrementing.

---

## 3. Spacing Scale (4px / 8px Base Grid)
- Micro gaps: `4px` (`gap-1`), `6px` (`gap-1.5`), `8px` (`gap-2`)
- Component internal: `12px` (`p-3`), `16px` (`p-4`), `20px` (`p-5`), `24px` (`p-6`)
- Card / Modal generous breathing room: `28px`–`36px` (`p-7` to `p-9`)
- Split-screen column gap: `40px` (`gap-10`) on mobile stack, `48px` (`lg:gap-12`) on desktop
- Primary touch target floor: **44px minimum** on core controls (unit pills `44px`, quantity buttons `32px` inside `44px` shell, primary CTAs `52px`–`56px`)

---

## 4. Layout Grid & Breakpoints

| Breakpoint | Min Width | Container Padding | Columns | Key Layout Shift |
|---|---|---|---|---|
| Mobile | `< 640px` | `20px` (`16px` header) | `1 col` | Single column, horizontal snap-scroll fruit shelf, compact header (`All`, `Orders`, `Cart`), 3D hint pill hidden to avoid button collision |
| Tablet (`sm`–`md`) | `640–1023px` | `32px` | `2 col` catalog | Side-by-side form inputs, full `All fruits` & `Sign in` labels |
| Desktop (`lg`) | `1024–1279px` | `40px` | `12 col` (`6 + 6` hero / `3 col` catalog) | Full split editorial hero, 5-card signature shelf locks to 5 equal columns |
| Wide (`xl`) | `≥ 1280px` | Centered `max-w-[1280px]` | `12 col` (`4 col` catalog) | Maximum breathable editorial margins |

---

## 5. Border Radii & Elevation Strategy
Fruit Counter follows **soft tactile geometry** — zero sharp `0px` corners on interactive elements, avoiding overly bubbly `rounded-3xl` cards for data forms:
- **Outer Showcase Cards & Modals:** `28px` (`rounded-[28px]`)
- **Catalog Fruit Cards:** `22px` (`rounded-[22px]`)
- **Nutrition / Summary / Order Cards:** `20px` (`rounded-[20px]`)
- **Shelf Cards & Did You Know Callouts:** `16px` (`rounded-[16px]`)
- **Primary CTAs:** `14px` (`rounded-[14px]`)
- **Inputs, Unit Pills, Icon Close Buttons:** `12px` (`rounded-[12px]`)
- **Header Controls, Badges, Filters, Toasts:** `9999px` (Full pill)

**Elevation Hierarchy:**
1. **Flat / Hairline (`1px solid #E6E0D4`):** Default shelf cards, nutrition blocks, cart items.
2. **Whisper Lift (`0 1px 2px rgba(16,25,32,0.04)`):** Header Cart pill, active segmented toggle.
3. **Interactive Hover (`0 14px 34px rgba(16,25,32,0.08)`):** Catalog cards lifting `-4px` on hover.
4. **Hero Spotlight (`0 24px 60px rgba(16,25,32,0.09)`):** Main fruit photo / 3D Live showcase card.
5. **Action Anchors (`0 10px 24px rgba(13,56,41,0.16)`):** Forest-green primary CTAs; floating Toast uses `0.30` opacity shadow for crisp separation.
