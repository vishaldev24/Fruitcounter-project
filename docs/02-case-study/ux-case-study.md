# Fruit Counter — UI/UX Case Study

> **Role:** Product UI/UX Designer & Frontend Design Engineer  
> **Platform:** Responsive Web App (Desktop, Tablet, Mobile)  
> **Region & Currency:** India (`INR / ₹`)  
> **Tech Stack:** React 18, TypeScript, Tailwind CSS v4, Three.js (WebGL), Framer Motion  
> **Visual Gallery:** See [`../04-screens/`](../04-screens/) (21 desktop screens at `1440×900`)

---

## 1. Executive Summary
**Fruit Counter** reimagines online fruit ordering in India. Most quick-commerce grocery apps optimize strictly for frantic warehouse density — tiny compressed thumbnails, flashing discount banners, zero origin storytelling, and no way to judge freshness or ripeness. **Fruit Counter** bridges the gap between an **artisanal neighborhood fruit vendor** and a **modern 3D-enabled commerce experience**, pairing editorial calm with transparent Indian market pricing, real-time 3D fruit inspection, and fast UPI/Card/COD checkout.

---

## 2. The Problem
When urban Indian shoppers buy fresh fruits online:
1. **Flat, low-trust visuals:** Small static thumbnails make it hard to gauge shape, peel quality, or freshness compared to picking fruit in person.
2. **Pricing ambiguity:** Prices swing between *"1 pack"*, *"4 pcs"*, and *"750 g"* — forcing users to do mental math to compare INR cost per kg.
3. **Missing Indian provenance & seasonality:** Shoppers rarely know if they are getting authentic *Ratnagiri Alphonso*, *Nagpur Santra*, *Mahabaleshwar Strawberry*, or *Gir Kesar* — or when a fruit is actually in peak season.
4. **Cluttered checkout fatigue:** Pop-ups, hidden handling charges, and upsell spam erode confidence before payment.

---

## 3. Goals & Target KPIs
| Goal | Design Strategy | Target Success Metric |
|---|---|---|
| Build trust before purchase | Real-time `3D Live` WebGL inspection + GI-tag / origin / ripeness guidance | >35% of fruit detail visitors engage with 3D toggle |
| Make pricing effortless | Uniform `1 piece` / `500 g` / `1 kg` selector with live tabular INR updates | <10 seconds from landing on fruit to adding to cart |
| Streamline Indian checkout | 1-click sample/saved address, transparent coupons, native UPI/QR/Card/COD | ≥65% checkout completion rate in usability tests |
| Create memorable delight | Dynamic per-fruit color theming + botanical trivia + calm Framer Motion transitions | ≥4.6 / 5 subjective visual appeal & clarity score |

---

## 4. Design Direction & Visual Concept
Instead of copying bright-yellow or neon-orange instant-delivery apps, we anchored **Fruit Counter** in an **editorial farmers-market aesthetic**:
- **Warm-cream canvas (`#FBF9F5`)** evokes linen paper and natural daylight.
- **Deep Forest Green (`#0D3829`)** anchors trust, freshness, and primary actions without screaming.
- **Dynamic Per-Fruit Theming:** Every fruit brings its own curated hero backdrop and ultra-soft tinted accent (`Strawberry` rose, `Banana` sunny yellow, `Orange` tangerine peach, `Lime` deep botanical green, `Pineapple` stone cream) — transforming the interface organically as you browse.
- **Editorial Typography:** High-contrast serif titles (`Cormorant Garamond` / `Playfair Display`) paired with clean geometric UI copy (`Plus Jakarta Sans`) and crate-stamp monospace eyebrows (`IBM Plex Mono`).

---

## 5. Key Design Solutions

### A. Editorial Split Hero + Instant Photo/3D Switch
The Home screen (`01-home-screen.png` & `02-home-3d-live.png`) eliminates banner clutter completely. One bold serif statement (*"Find your fresh pick."*), one primary CTA (`Shop bananas →`), one secondary path (`Browse all 30 fruits`), and a commanding rounded square showcase card with a **1-click Photo ↔ 3D Live switch**.

### B. Multi-Unit Pricing Without Mental Math
On every Fruit Detail screen (`03`–`07`) and every Catalog Card (`10-all-fruits-catalog.png`), shoppers toggle transparently between **`1 piece`**, **`500 g`**, and **`1 kg`**. Contextual notes (*"~22 g jumbo berry"*, *"3–4 oranges"*, *"1 whole (~1.1–1.3 kg)"*) translate weights into real kitchen expectations.

### C. Full Fruit Detail Story (Beyond Price)
Scrolling beneath the hero (`09-fruit-profile-nutrition.png`) surfaces what a knowledgeable Indian fruit vendor shares:
- **Taste Profile** animated bars (`Sweetness`, `Tartness`, `Juiciness`) + Water %
- **Nutrition per 100 g** 6-tile snapshot (`Calories`, `Vitamin C`, `Carbs`, `Fiber`, `Sugar`, `Potassium`)
- **Care & Selection** (`Storage`, `How to pick`, `Health benefits`, `Serving ideas`)
- **Botanical Trivia** inside the per-fruit tinted *"DID YOU KNOW?"* card.

### D. Catalog Discovery for 30 Authentic Indian Fruits
The `All fruits` view (`10-all-fruits-catalog.png`) expands the signature 5-card shelf into a rich 30-fruit catalog covering *GI-tagged*, *Peak Now*, and *Organic* Indian harvests — searchable by **English name, Hindi/local name (*Aam*, *Santra*, *Nimbu*, *Sitaphal*), or Indian state**.

### E. Grouped Cart & Frictionless Indian Checkout
- **Smart Grouping (`13-cart-drawer-populated.png`):** Selecting two pack sizes of the same fruit groups them neatly under one fruit card.
- **Free Delivery Gamification:** Progress bar toward `₹499` free Morning Harvest delivery.
- **Authentic Indian Payment Flow (`14`–`18`):** Delivery slots, working promo codes (`FIRST50`, `FRESH10`, `MANGO20`, `ORCHARD75`), **UPI ID + Scan QR**, **Card with live dark-forest preview**, **Net Banking**, **Cash on Delivery**, printable order receipt, and live status tracking with 1-click reorder.

### F. Frictionless Account & Mobile OTP Onboarding
The Auth page (`19-sign-in-page.png` & `20-create-account-page.png`) mirrors the editorial split layout with a live 3D fruit switcher, supporting both **Email & Password** and **Indian Mobile (`+91`) OTP**, plus instant demo sign-in and Checkout auto-fill.

---

## 6. Iterations Driven by Live QA Testing
Real browser testing uncovered critical polish improvements — all resolved before final handoff (full log in [`usability-testing-and-qa-log.md`](./usability-testing-and-qa-log.md)):
1. **Isolated PostCSS config:** Prevented parent directory config collisions so Tailwind v4 styles compile deterministically.
2. **Narrow-mobile 3D toolbar overlap:** Hid the `"Drag to rotate 360°"` hint pill below `640px` so zoom/play/reset controls always have unobstructed touch targets.
3. **Mobile header tightness:** Scaled brand mark/padding below `640px` so `All`, `Orders`, `Sign in`, and `Cart` never clip.
4. **Non-blocking toast placement:** Moved desktop confirmation toast to bottom-right so it never covers the *"DID YOU KNOW?"* card.
5. **3D Banana contrast:** Deepened yellow-amber peel gradients and speckle shading so the 3D bunch stands out cleanly from its sunny backdrop.

---

## 7. Next Steps & Future Roadmap
- **Phase 2 (Real-world scale):** Live mandi-synced daily INR prices per pincode, headless CMS + Razorpay/Stripe live webhooks, real SMS OTP (Firebase Auth / MSG91).
- **Phase 3 (AR & Personalization):** WebXR / AR *"View fruit in your kitchen"*, weekly fruit-basket subscriptions, seasonal harvest alerts (e.g., first Ratnagiri Alphonso drop), Hindi/Marathi/Tamil localization, and Dark Mode.
