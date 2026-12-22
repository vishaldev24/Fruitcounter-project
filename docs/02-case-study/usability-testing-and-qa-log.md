# Usability Testing & Live QA Iteration Log

All issues below were discovered during live end-to-end automated browser QA across desktop (`1280×800`, `1440×900`) and narrow mobile (`~300px`) viewports.

---

## 1. End-to-End Flow Verification Summary

| Flow Tested | Viewport | Status | Notes |
|---|---|---|---|
| Home screen & signature 5-card shelf | `1280×800`, `1440×900` | ✅ **PASS** | Crisp typography, Banana photo, Cart `0` |
| Home `3D Live` toggle (Three.js WebGL) | `1280×800`, `1440×900` | ✅ **PASS** | WebGL canvas renders cleanly, 0 uncaught errors |
| Signature fruit details (`01`–`05`) + Nutrition | `1440×900` | ✅ **PASS** | Accurate INR prices, animated Taste meters |
| Add 2× Strawberry (`500 g`) + Cart badge update | `1280×800` | ✅ **PASS** | Badge updates `0 → 2`, toast appears |
| All 30 Indian fruits Catalog + Search (`"Mango"`) | `1440×900` | ✅ **PASS** | 30 cards, 0 broken images, instant filter |
| Alphonso Mango `3D` preview modal | `1440×900` | ✅ **PASS** | OrbitControls modal opens/closes cleanly |
| Cart drawer empty + grouped populated state | `1440×900` | ✅ **PASS** | Grouped by fruit with free delivery progress bar |
| Checkout Step 1 + sample Mumbai address + `FIRST50` | `1440×900` | ✅ **PASS** | Exact math: `₹330 - ₹50 + ₹39 = ₹319` |
| Checkout Step 2 (UPI / Card / Net Banking / COD) | `1440×900` | ✅ **PASS** | Live dark-forest card preview mirrors inputs |
| Demo UPI Payment → Confirmation & Live Tracking | `1440×900` | ✅ **PASS** | Order `#FC-831253` created & tracked |
| Sign in / Create account + Mobile OTP (`+91`) | `1280×800`, `1440×900` | ✅ **PASS** | Demo OTP auto-fill, 3D fruit switcher, avatar pill |
| Profile Drawer + Edit + Sign out | `1280×800`, `1440×900` | ✅ **PASS** | Header returns cleanly to `"Sign in"` |

---

## 2. Issues Found & Iterations Shipped

| ID | Severity | Screen / Area | Issue Observed | Resolution Implemented |
|---|---|---|---|---|
| **QA-01** | **P0 Blocker** | App Bootstrap (`vite.config.ts`) | Vite walked up to a stray `C:\Users\visha\postcss.config.js` missing `autoprefixer`, blocking CSS load. | Explicitly set `css: { postcss: { plugins: [] } }` in `vite.config.ts` to isolate Tailwind v4 Vite plugin. Verified clean build & load. |
| **QA-02** | **P1 Mobile UI** | `Fruit3DViewer.tsx` | On narrow screens (`~300px`), the `"Drag to rotate 360°"` hint pill overlapped bottom-right Zoom buttons. | Updated hint pill to `hidden sm:flex` so mobile zoom/play/reset controls have full unobstructed touch targets. |
| **QA-03** | **P1 Mobile UI** | `Header.tsx` | On narrow screens (`~300px`), `"Fruit Counter"` + pills tightened and clipped `"Cart"` spacing. | Compacted mobile monogram (`32px`), wordmark (`17.5px`), button heights (`36px`), and horizontal padding (`px-2.5`). |
| **QA-04** | **P2 UX Polish** | `Toast.tsx` | Center-bottom toast on `1280×800` briefly overlapped the `"DID YOU KNOW?"` card. | Anchored toast to `sm:bottom-6 sm:right-6` on desktop (bottom-center on mobile) to keep left purchase column completely clear. |
| **QA-05** | **P2 Visual** | `Fruit3DViewer.tsx` (Banana) | 3D Banana bunch looked slightly pale against the vibrant `#FFE333` backdrop. | Deepened peel canvas gradient (`#E2B40F` → `#F5CB1B` → `#7A5610`), increased natural freckles, and slightly raised roughness (`0.48`). |
| **QA-06** | **Minor Note** | Console | Non-fatal `ResizeObserver loop completed with undelivered notifications.` occasionally logged when toggling WebGL canvas containers. | Documented as harmless browser ResizeObserver frame warning; zero impact on rendering or UX. |

---

## 3. Recommended Moderated Usability Test Script (Next Round)
1. **Task 1 (Discovery):** *"Find a GI-tagged mango from Maharashtra and inspect it in 3D before checking its price per kg."*
2. **Task 2 (Comparison):** *"Add both 500 g and 1 kg of Strawberries to your cart and verify how they appear inside the cart."*
3. **Task 3 (Checkout):** *"Apply the cheapest valid promo code, pick the free delivery window, and pay via UPI."*
4. **Task 4 (Auth):** *"Create an account, place a sample order, sign out, and sign back in."*
5. **Post-Test Metric:** Single Ease Question (`SEQ 1–7`) + System Usability Scale (`SUS`, target `> 82`).
