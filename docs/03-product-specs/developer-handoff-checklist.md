# Developer Handoff Checklist & Production Readiness

## 1. Repository Reference
- **Live App Source:** `C:\Users\visha\.gemini\antigravity\scratch\fruit-counter`
- **Build Command:** `npm run build` (`tsc -b && vite build`) — Verified clean, **0 TS errors**
- **Dev Command:** `npm run dev -- --port 5173 --strictPort`
- **Design Tokens:** [`../01-design-system/design-tokens.json`](../01-design-system/design-tokens.json) & [`../01-design-system/tokens.css`](../01-design-system/tokens.css)

---

## 2. Asset Specifications
- **Studio Hero Images (`public/images/`):**
  - `strawberry.jpg`, `pineapple.jpg`, `banana.jpg`, `orange.jpg`, `lime.jpg`
  - Format: `1:1` square JPEG, ~520–635 KB each. *Production recommendation:* Convert to `WebP`/`AVIF` (`<120 KB`) with `<picture>` fallback and serve via CDN.
- **Extended 25 Indian Fruits:** Procedural radial SVG studio illustrations (`FruitThumbnail.tsx`) with zero external image requests — ideal for instant first paint; swap with photography progressively when real SKU photos are shot.
- **3D Models (`Fruit3DViewer.tsx`):** 100% procedural Three.js geometries + Canvas PBR bump/color maps (zero `.glb`/`.gltf` download overhead!).

---

## 3. Accessibility (A11y) Handoff Checklist
- [x] Verified WCAG AA/AAA text contrast ratios across all brand, neutral, semantic, and fruit-tint label pairs.
- [x] Non-color active state cues (`"Viewing now"` label, icons + bold timeline states, explicit validation copy).
- [x] Semantic dialog roles (`role="dialog"`, `aria-modal="true"`, `aria-label`) on Cart, Orders, and Profile drawers.
- [x] Keyboard `←` / `→` arrow navigation on Fruit Detail view.
- [ ] **Production P1:** Add `Esc` key handler to close active drawers/modals + focus trap inside modals.
- [ ] **Production P1:** Add `prefers-reduced-motion` media query check to disable auto-rotate & bob animations for motion-sensitive users.
- [ ] **Production P1:** Add high-visibility `:focus-visible` ring (`2px solid #0D3829`, `outline-offset: 2px`) across all buttons and inputs.

---

## 4. Performance Optimization Roadmap
- Current bundle (`dist/assets/index-*.js`): `~1.0 MB` minified (`~276 KB` gzipped), largely due to bundled `three` + `framer-motion`.
- **Recommended code-splitting:** Lazy-load `Fruit3DViewer.tsx` (`React.lazy` + `Suspense`) and add `manualChunks` in `vite.config.ts` to split `three` into its own cached chunk — cutting initial Home screen JS by **~55%**.

---

## 5. Backend Integration Mapping (Demo → Production)
| Current Client Layer | Recommended Production Service |
|---|---|
| `src/data/fruits.ts` (static catalog) | Headless CMS (Sanity / Strapi) + PostgreSQL pricing synced per pincode |
| `localStorage` cart | Authenticated Redis / Postgres cart API (`GET/PATCH /api/cart`) |
| Simulated `CheckoutFlow.tsx` payments | **Razorpay Checkout SDK** (UPI Intent/QR, Cards, Net Banking, COD) + server webhook signature verification |
| Demo `AuthPage.tsx` OTP/Email | **Firebase Auth / Clerk / MSG91** with real JWT HttpOnly cookies |
| `OrdersDrawer.tsx` step simulator | WebSocket / Server-Sent Events connected to delivery fleet webhooks |
