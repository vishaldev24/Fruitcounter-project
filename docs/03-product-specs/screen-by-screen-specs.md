# Screen-by-Screen UI/UX Specifications (All 21 Screens)

Every screen below maps 1:1 to its `1440×900` capture in [`../04-screens/`](../04-screens/).

| # | Screenshot | Primary Goal | Key CTAs & Interactions | Edge / Responsive Notes |
|---|---|---|---|---|
| **01** | `01-home-screen.png` | Introduce brand & hero pick with zero clutter | `Shop bananas →`, `Browse all 30 fruits`, `Photo / 3D Live`, 5 shelf cards, `Sign in`, `Cart` | Stacks hero copy above visual below `1024px`; shelf scrolls horizontally |
| **02** | `02-home-3d-live.png` | Demonstrate tactile 3D inspection immediately | Drag 360°, zoom `+/-`, pause/play spin, reset view, switch back to `Photo` | Hint pill hidden below `640px` to protect zoom button taps |
| **03** | `03-fruit-detail-strawberry.png` | Convert browse → add to cart (`₹15/pc`) | Unit pills (`1 piece`/`500 g`/`1 kg`), Qty stepper, `Add to cart`, Prev/Next arrows | Keyboard `←`/`→` cycles all 30 fruits |
| **04** | `04-fruit-detail-pineapple.png` | Showcase neutral-stone editorial contrast (`₹95/pc`) | Same purchase controls + GI Tag (`Vazhakulam`) badge | Sage-tinted `DID YOU KNOW?` card & active border |
| **05** | `05-fruit-detail-banana.png` | Showcase vibrant yellow harmony (`₹12/pc`) | Same purchase controls + `Organic` badge | Sunny `#FBF5DC` tint with AA `#6F580D` eyebrow |
| **06** | `06-fruit-detail-orange.png` | Showcase citrus warmth (`₹18/pc`) | Same purchase controls + `GI Tag` (`Nagpur Santra`) | White pill capsules protect contrast over `#F27A06` |
| **07** | `07-fruit-detail-lime.png` | Showcase dark-hero emerald palette (`₹8/pc`) | Same purchase controls | `isDarkHero: true` activates translucent white 3D controls |
| **08** | `08-fruit-detail-3d-strawberry.png` | Interactive 3D inspection inside detail hero | Rotate/zoom/pause/reset 3D Strawberry | Procedural achenes seed bump map + glossy clearcoat |
| **09** | `09-fruit-profile-nutrition.png` | Educate buyers on taste, macros & care | Expand/collapse toggle, animated Taste meters | 3-col desktop → 2-col tablet → 1-col mobile |
| **10** | `10-all-fruits-catalog.png` | Browse/filter/sort all 30 Indian fruits | Search (English/Hindi/State), category rail, `Peak Now`, `GI Tagged`, Sort, inline unit pick, `3D`, `+ Add` | Empty filter state shows *"Reset all filters"* button |
| **11** | `11-fruit-3d-modal-alphonso.png` | Inspect any catalog fruit in 3D without losing scroll | OrbitControls, `Add 1 kg to cart`, `Full details & nutrition`, close `X` / backdrop | Spring enter animation (`damping: 28`) |
| **12** | `12-cart-drawer-empty.png` | Clear, inviting empty state | `Continue shopping`, close `X` | Matches original editorial cart design verbatim |
| **13** | `13-cart-drawer-populated.png` | Review grouped items & delivery goal | Free delivery bar (`₹499`), `-/+` steppers, Trash remove, `Clear`, `Proceed to checkout →` | Different pack sizes grouped under one fruit card |
| **14** | `14-checkout-address-step.png` | Capture validated Indian address, slot & coupon | `Use sample Mumbai address`, 3 delivery slots, coupon input & chips, `Continue to payment →` | Inline rose validation banner for invalid phone/pincode |
| **15** | `15-checkout-payment-upi.png` | Fast native Indian UPI payment | `UPI ID` / `Scan QR` toggle, `GPay`/`PhonePe`/`Paytm`/`BHIM` chips, `Pay securely` | Demo-safe green banner clearly states no real charge |
| **16** | `16-checkout-payment-card.png` | Card payment with tactile real-time feedback | Auto-spaced 16-digit number, name, `MM/YY`, CVV live dark-forest preview | Prevents invalid card length/expiry/CVV submission |
| **17** | `17-order-confirmed.png` | Celebrate order & provide clear receipt | `Track live order`, `Print receipt` (`window.print()`), `Continue shopping` | Shows `#FC-XXXXXX` ID, itemized summary, address |
| **18** | `18-orders-tracking-drawer.png` | Build post-purchase confidence | 5-stage progress timeline, `Simulate next step`, 1-click `Reorder` | Newly placed order gets `#0D3829` highlight border |
| **19** | `19-sign-in-page.png` | Frictionless editorial sign-in | `Email & Password` / `Mobile OTP (+91)` switch, show/hide password, `Google (Demo)`, `Try demo user`, 3D dot switcher | Forgot password reveals inline demo tip |
| **20** | `20-create-account-page.png` | Fast onboarding with live password strength | Name, Email, optional `+91` Mobile, 4-bar strength meter, duplicate check | Persists locally in `fruit-counter-accounts-v1` |
| **21** | `21-profile-drawer.png` | Account management & quick order jump | `My Orders` shortcut, edit Name/Mobile/City, `Save profile`, `Sign out` | Email field disabled read-only with `#F4F0E8` fill |
