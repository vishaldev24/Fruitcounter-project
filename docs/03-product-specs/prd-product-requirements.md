# Product Requirements Document (PRD) — Fruit Counter v1.0

| Field | Detail |
|---|---|
| **Product Name** | Fruit Counter — Fresh Indian Fruit Market |
| **Document Status** | v1.0 Implemented & QA-Verified (Demo Backend / LocalStorage) |
| **Target Market** | Urban India (INR `₹`, 22 major states/UTs supported in checkout) |
| **Supported Platforms** | Responsive Web (Mobile `<640px`, Tablet `640–1023px`, Desktop `≥1024px`) |

---

## 1. Product Vision & Scope
Build an editorial, high-trust fruit ordering experience celebrating authentic Indian harvests with transparent unit pricing, real-time 3D fruit inspection, seamless UPI/Card/Net Banking/COD demo checkout, and persistent order tracking.

---

## 2. Feature Priority Matrix

### P0 — Core Launch Features (Built ✅)
- Editorial Home screen featuring daily hero pick (`Banana`) + `Photo / 3D Live` toggle + 5-card signature shelf (`Strawberry`, `Pineapple`, `Banana`, `Orange`, `Lime`).
- Full Fruit Detail pages for **all 30 Indian fruits** with `1 piece`, `500 g`, `1 kg` switcher, quantity stepper (`1`–`25`), INR total preview, *"DID YOU KNOW?"* trivia, Taste Profile bars, Nutrition per 100 g, Benefits, Storage, Ripeness tip, & Serving Ideas.
- Real-time procedural **Three.js 3D Fruit Viewer** (`OrbitControls`, zoom, auto-spin toggle, reset view, WebGL fallback).
- Searchable, filterable, sortable **All 30 Fruits Catalog Grid** with inline unit picker, quick `+ Add`, and `3D` modal inspector.
- Slide-over **Cart Drawer** grouped by fruit, pack quantity steppers, remove/clear, and `₹499` free Morning Harvest delivery bar.
- Multi-step **Checkout & Payment Flow** (Indian address validation + sample Mumbai fill, delivery slots, promo codes, UPI ID & QR, Card with live preview, Net Banking, COD, animated processing, printable receipt).
- **Order History & Live Order Tracking** drawer with 5-stage progress simulator and 1-click Reorder.
- **Sign in / Create account Page** (Email & Password, Indian Mobile `+91` OTP demo, Google demo, Try demo user) + **Profile Drawer** + Checkout auto-fill.

### P1 — Fast Follow (Recommended Production Phase)
- Live backend (REST/GraphQL) synced with mandi/regional warehouse pricing per pincode.
- Real payment gateway (Razorpay / Cashfree / Stripe India) with webhook verification.
- Real SMS OTP authentication (Firebase Auth / MSG91 / Twilio Verify).
- Saved multiple addresses (`Home`, `Work`, `Parents`) + Pincode serviceability API.

### P2 — Growth & Differentiation
- WebXR / AR camera placement (*"View fruit on your table"*).
- Weekly curated fruit box subscriptions & pause/skip controls.
- Multi-language support (`Hindi`, `Marathi`, `Tamil`, `Kannada`).
- Seasonal harvest waitlist notifications (*"Notify me when Ratnagiri Alphonso drops"*).

---

## 3. Business Rules & Calculations
- **Currency:** Indian Rupees (`₹`), formatted with `en-IN` grouping (`toLocaleString('en-IN')`).
- **Free Delivery Threshold:** `₹499` subtotal waives delivery fee across **all** slots.
- **Delivery Slots:**
  - `Express Fresh` (`30–45 mins`): `₹39` (free at `≥ ₹499`)
  - `Same-day Evening` (`Today, 6 PM – 9 PM`): `₹19` (free at `≥ ₹499`)
  - `Morning Harvest` (`Tomorrow, 7 AM – 10 AM`): `₹0` (Always free)
- **Promo Codes:**
  - `FIRST50` — Flat `₹50` off, min order `₹250`
  - `FRESH10` — `10%` off (max `₹150`), min order `₹399`
  - `MANGO20` — `20%` off (max `₹250`), min order `₹899`
  - `ORCHARD75` — Flat `₹75` off, min order `₹599`
- **Cart Grouping Rule:** Items sharing `fruitId` are grouped visually into one card; items sharing `(fruitId, unit)` merge quantities.
- **Order ID Format:** `FC-` followed by 6 random digits (`#FC-831253`).
- **Phone Validation (India):** Exactly 10 digits starting with `6–9` (`/^[6-9]\d{9}$/`).
- **Pincode Validation (India):** Exactly 6 numeric digits (`/^\d{6}$/`).

---

## 4. Non-Functional Requirements
- **Performance:** Cap WebGL DPR to `2`, dispose Three.js resources on unmount/fruit change, lazy-load thumbnails.
- **Accessibility:** WCAG AA+ text contrast across all UI/label pairings, semantic `role="dialog"`, `aria-modal="true"`, `aria-label` on icon buttons, keyboard `←`/`→` fruit cycling.
- **Privacy & Demo Transparency:** Zero real card numbers, CVVs, or OTPs transmitted to external servers; explicit mint demo-safe banners appear inside both Checkout Payment and Auth screens.
- **Resilience:** Graceful `localStorage` try/catch wrappers; WebGL fallback message when GPU context cannot initialize.

---

## 5. Recommended Analytics Events Schema (Post-Launch)
| Event Name | Properties | Funnel Purpose |
|---|---|---|
| `fruit_viewed` | `fruit_id`, `category`, `source` (`shelf`/`catalog`/`home`) | Measure discovery path |
| `fruit_3d_toggled` | `fruit_id`, `mode` (`3d`/`photo`), `surface` (`hero`/`modal`) | Track 3D engagement lift |
| `add_to_cart` | `fruit_id`, `unit`, `quantity`, `unit_price`, `line_total` | Measure unit preference |
| `coupon_applied` | `code`, `discount_amount`, `success` | Optimize promo ROI |
| `checkout_started` | `subtotal`, `item_count`, `is_signed_in` | Measure cart→checkout drop |
| `payment_selected` | `method` (`upi`/`card`/`netbanking`/`cod`) | Track Indian payment mix |
| `order_completed` | `order_id`, `total`, `delivery_slot`, `discount` | Primary conversion KPI |
| `auth_completed` | `mode` (`login`/`signup`), `provider` (`email`/`mobile`/`google`/`demo`) | Onboarding conversion |
