# Interaction & UX Writing (Microcopy) Guide

## 1. Voice & Tone Principles
Fruit Counter writes like a **warm, well-read neighborhood fruit curator** — never robotic, never loud or pushy.

| Attribute | We Sound Like ✅ | We Avoid ❌ |
|---|---|---|
| **Warm & Grounded** | *"Find your fresh pick."* | *"HURRY!! MEGA FRESH FRUIT SALE!!"* |
| **Specific & Transparent** | *"₹18 per piece · 3–4 oranges"* | *"Best price guaranteed!"* |
| **Culturally Indian** | *"Nagpur Santra · GI Tag"* / *"Nimbu paani with black salt"* | Generic Western copy (*"Limes for margaritas"*) |
| **Reassuring on Demo Flows** | *"Interactive demo checkout — no real card or bank charge is processed."* | Pretending real money is charged |

---

## 2. Formatting Standards
- **Currency:** Prefix `₹` with **no space**, Indian grouping (`₹1,240`, never `Rs. 1240` or `INR 1240`).
- **Weights & Counts:** Space before unit (`500 g`, `1 kg`, `100 g`), singular/plural `1 piece` / `2 packs`.
- **Phone Numbers:** `+91` badge followed by 10 numeric digits.
- **Order IDs:** `#FC-XXXXXX` in monospace (`font-mono`).
- **Indexes:** Zero-padded two-digit stamps (`01`, `02`, `05 / 30`).

---

## 3. Microcopy Deck (Exact UI Strings)

### Navigation & Hero
- Brand subtitle: `FRESH FRUIT MARKET`
- Hero H1: `Find your fresh pick.`
- Hero body: `Explore 30 fresh Indian fruits in real-time 3D, choose how much you need, and add your picks to your cart.`
- Primary CTA: `Shop bananas →`
- Shelf heading: `Explore the fruit shelf`
- Active card status: `Viewing now` (inactive: `View fruit`)

### Cart & Empty States
- Empty cart title: `Nothing in your cart yet`
- Empty cart body: `Pick a fruit and add it here when you’re ready.`
- Grouping helper: `Quantities are counted in packs. Different sizes are grouped by fruit.`
- Free delivery unlocked: `You unlocked FREE Morning Harvest delivery!`
- Free delivery nudge: `Add ₹{X} more for free Morning Harvest delivery`

### Auth & Checkout Validation
- Invalid email: `Please enter a valid email address.`
- Wrong password: `Incorrect password for this account. Please try again.`
- Duplicate email: `An account with this email already exists. Try signing in.`
- Invalid Indian mobile: `Enter a valid 10-digit Indian mobile number.`
- Invalid pincode: `Enter a valid 6-digit Indian pincode.`
- Invalid promo code: `Invalid promo code. Try FIRST50 or FRESH10.`
- Min order promo error: `Add ₹{X} more to use {CODE}.`
- Processing states: `Initiating secure payment...` → `Verifying with bank / UPI...` → `Confirming fresh fruit order...`
- Order success: `Your fresh picks are on the way!`
