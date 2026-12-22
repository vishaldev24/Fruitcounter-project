# Components Inventory & Specification Library

A complete engineering & design handoff spec covering every reusable UI component in **Fruit Counter**.

---

## Component Summary Matrix

| # | Component | Source File | Purpose | Interactive States |
|---|---|---|---|---|
| 1 | **Header** | `src/components/Header.tsx` | Sticky top bar with brand monogram, route context, catalog trigger, orders count, auth/avatar, and cart pill | Default, active view pill, signed-out vs signed-in avatar, mobile compact |
| 2 | **Primary CTA Button** | Shared Tailwind pattern | Main forward actions (`Shop bananas`, `Add to cart`, `Proceed to checkout`, `Pay securely`) | Default, hover (`#08291E` + arrow shift), active (`scale-0.98`), success (`Check`), disabled |
| 3 | **Secondary Outline Button** | Shared Tailwind pattern | Auxiliary actions (`Browse all 30 fruits`, `Print receipt`, `Reorder`) | Default, hover (`#F7F3EC`), focus ring |
| 4 | **Unit Selector Pill** | `FruitDetailView.tsx`, `CatalogGrid.tsx` | Pick `1 piece`, `500 g`, or `1 kg` | Unselected white, selected fruit-tinted bg + border + dark fruit label |
| 5 | **Quantity Stepper** | `FruitDetailView.tsx`, `CartDrawer.tsx` | Increment/decrement pack quantity (`1`–`25` detail, `0` removes in cart) | Default, min-clamped (`1`), button hover `#F3EFE7` |
| 6 | **Media Mode Toggle** | `HeroHome.tsx`, `FruitDetailView.tsx` | Segmented switch: `Photo / Card` ↔ `3D Live` | Active (`#0D3829` fill), inactive muted |
| 7 | **Real-Time 3D Viewer** | `src/components/Fruit3DViewer.tsx` | Three.js procedural 3D model + OrbitControls + studio lighting + control pills | Auto-spinning, paused, dragging (`cursor-grabbing`), WebGL fallback |
| 8 | **Fruit Thumbnail** | `src/components/FruitThumbnail.tsx` | Studio photo for signature 5 + shaded radial SVG studio art for 25 extended fruits | Idle, hover `scale-1.04` |
| 9 | **Fruit Shelf Card** | `src/components/FruitShelf.tsx` | Compact bottom horizontal selector card (`01`–`05`) | Default white, hover lift, active fruit-tinted (`Viewing now`) |
| 10 | **Catalog Fruit Card** | `src/components/CatalogGrid.tsx` | Full commerce card with index, `3D` button, GI/Organic tags, rating, inline unit switch, quick `Add` | Default, hover lift (`-4px`), unit switched |
| 11 | **Did You Know Callout** | `FruitDetailView.tsx` | Per-fruit tinted botanical trivia card | Static tinted surface (`tintBg`, uppercase mono `labelText`) |
| 12 | **Taste Profile Meter** | `FruitDetailView.tsx` | Animated progress bars (`Sweetness`, `Tartness`, `Juiciness`) | Enter width animation `0 → %` (`650ms`) |
| 13 | **Nutrition Fact Tile** | `FruitDetailView.tsx` | 2×3 mini data tile per 100 g | Static `#FBF9F5` tile with `#EFEBE2` hairline |
| 14 | **Filter Chip Rail** | `CatalogGrid.tsx` | Category pills (`ALL`, `CITRUS`, `BERRIES`, ...) + trait toggles (`Peak Now`, `GI Tagged`) | Unselected white, active `#0D3829` or `#E8F1EC` |
| 15 | **3D Preview Modal** | `src/components/Fruit3DModal.tsx` | Split modal (7-col WebGL + 5-col pricing & actions) | Open spring, close X, backdrop dismiss |
| 16 | **Cart Slide-over Drawer** | `src/components/CartDrawer.tsx` | Right drawer (`max-w-[500px]`), grouped by fruit, free delivery bar | Empty card state, populated grouped state, clear confirm |
| 17 | **Checkout Multi-Step Modal** | `src/components/CheckoutFlow.tsx` | Address + Slots + Coupons → Payment (UPI ID/QR, Card live preview, Net Banking, COD) → Processing → Receipt | Step 1, Step 2, Validation error, Animated processing, Confirmed |
| 18 | **Live Card Preview** | `CheckoutFlow.tsx` | Gradient `#0D3829` virtual card mirroring inputs live | Empty placeholders, masked digits, cardholder uppercase, MM/YY |
| 19 | **Order Tracking Drawer** | `src/components/OrdersDrawer.tsx` | Timeline stepper (`confirmed` → `picking` → `packed` → `out_for_delivery` → `delivered`) | Active step highlight, highlighted newly placed order, Reorder |
| 20 | **Auth Page** | `src/components/AuthPage.tsx` | Split Sign in / Create account with Email, Mobile OTP (`+91`), Password strength meter, Google/Demo buttons, 3D switcher | Login Email, Login OTP (send/verify), Signup, Error banner, Forgot notice |
| 21 | **Profile Drawer** | `src/components/ProfileDrawer.tsx` | Avatar header, My Orders shortcut, Edit profile form, Sign out | View/Edit, Saved checkmark feedback |
| 22 | **Floating Toast** | `src/components/Toast.tsx` | Transient confirmation pill (`bottom-right` desktop, `bottom-center` mobile) | Enter/Exit spring, auto-dismiss `3200ms`, action link (`View cart`) |
| 23 | **Footer** | `src/components/Footer.tsx` | Hairline footer with INR disclaimer, Catalog & Track Order links | Default, hover link highlight |

---

## Detailed Specs for Core Components

### 1. Primary CTA Button
- **Height:** `54px` (`HeroHome`, `CartDrawer`) / `56px` (`FruitDetailView`) / `52px` (`CheckoutFlow`)
- **Radius:** `14px` (main pages) / `12px` (drawers & modals)
- **Background:** `#0D3829` → Hover `#08291E`
- **Text:** `#FBF9F5`, `Plus Jakarta Sans`, `15px–15.5px`, SemiBold (`600`)
- **Icon:** `ArrowRight` (`16px–18px`, Lucide), shifts `+4px` right on group hover
- **Shadow:** `0 10px 24px rgba(13, 56, 41, 0.16)`
- **A11y:** Focus-visible outline recommended; `type="button"` / `type="submit"`; dynamic label confirms action (`Added to cart — ₹330`).

### 2. Catalog Fruit Card (`CatalogGrid.tsx`)
- **Aspect Ratio:** Image zone `aspect-[1/0.86]`, rounded top corners clipped inside `rounded-[22px]`
- **Overlays:** Top-left index badge (`01`..`30`), top-right interactive `3D` button (`Box` icon + `"3D"`), bottom-left `GI` / `Organic` micro badges
- **Content Stack:**
  1. Row: Category micro-label (`fruit.theme.labelText`) + Star rating (`#E5A323` star + `4.9`)
  2. Serif Title (`26px`) + Local Hindi/regional subtitle (`12px`)
  3. Origin row (`MapPin` icon + Indian state)
  4. Segmented inline pack switch (`1 pc` | `500 g` | `1 kg`) inside `#F5F2EB` track
  5. Footer row: Tabular INR price + `/ unit` on left; compact `#0D3829` `+ Add` button (`36px` tall) on right.

### 3. Cart Slide-over Drawer (`CartDrawer.tsx`)
- **Backdrop:** `rgba(143, 152, 147, 0.72)` + `backdrop-blur-[2px]`
- **Width:** `100%` mobile, `max-w-[500px]` desktop
- **Header:** Eyebrow `FRUIT COUNTER / YOUR PICKS`, Editorial H2 `Your cart` (`46px`), square white close button (`44×44px`, `rounded-[12px]`)
- **Grouping Rule:** Cart items are grouped by `fruitId` so selecting both `500 g` and `1 kg` of Strawberries shows **one card** with two size rows — honoring the subtitle promise: *"Different sizes are grouped by fruit."*
- **Free Delivery Bar:** Computes gap against `FREE_DELIVERY_THRESHOLD = ₹499` for Morning Harvest delivery.

### 4. Checkout Payment Tabs (`CheckoutFlow.tsx`)
- **Grid:** `2×2` on mobile, `4×1` on desktop (`UPI`, `Card`, `Net Banking`, `Cash on Del.`)
- **Active Style:** Solid `#0D3829` fill with white icon/label (high contrast & unmistakable active state)
- **UPI Sub-modes:** Toggle pill between `UPI ID` (with `GPay`, `PhonePe`, `Paytm`, `BHIM` handle auto-suffix chips) and `Scan QR` (crisp inline SVG QR graphic displaying exact INR total).

### 5. Auth Page Split Layout (`AuthPage.tsx`)
- **Left (`6 col`):** Single elevated white card (`rounded-[28px]`, `p-6 sm:p-9`), mode toggle (`Sign in` / `Create account`), demo-safe mint banner, login method pills (`Email & Password` / `Mobile OTP (+91)`), validation banner (`#FCEBEC` / `#A22933`), divider, `Google (Demo)` & `Try demo user` actions.
- **Right (`6 col`):** Live `Three.js` 3D showcase with dot switcher (`Strawberry`, `Alphonso Mango`, `Banana`) + 3 horizontal trust/value perk cards below.

---

## Iconography Standard
- **Library:** `lucide-react` (`strokeWidth: 2` default)
- **Sizes:** `12px–14px` inside pills/chips, `16px–18px` inside primary buttons & inputs, `20px–24px` inside headers/empty/confirmation states.
- **Tone Rule:** Never mix filled emoji icons with thin-line Lucide icons inside the core UI.
