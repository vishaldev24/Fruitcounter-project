# User Research, Competitive Analysis & Personas

## 1. Research Approach
To design an Indian fruit ordering app that feels grounded rather than generic, research was structured around three lenses:
1. **Heuristic audit** of India’s leading grocery/quick-commerce apps (Blinkit, Zepto, BigBasket, Swiggy Instamart).
2. **Qualitative behavioral synthesis** of urban Indian fruit-buying habits (daily staples like banana/lime vs. premium seasonal buys like Alphonso mango & Mahabaleshwar strawberry).
3. **Task-flow benchmarking** from fruit discovery → pack selection → cart review → UPI payment → live order tracking.

---

## 2. Core User Pain Points Identified
- **Mental-math pricing friction:** Listings mix `250 g`, `500 g`, `4 pcs`, and `1 pack` unpredictably without showing equivalent piece/weight context.
- **Zero tactile inspection:** Shoppers who prefer picking firm mangoes or thin-skinned limes at the local mandi distrust blind flat thumbnails.
- **Origin skepticism:** High-value Indian fruits (*Alphonso*, *Kesar*, *Nagpur Orange*, *Shahi Lychee*) are frequently imitated; users want visible GI tags and state provenance.
- **Hidden checkout costs:** Surge fees and unclear coupon thresholds frustrate buyers at the final payment step.
- **Dietary guesswork:** Health-conscious buyers and parents want quick Vitamin C, sugar, fiber, and storage facts right on the product page.

---

## 3. Competitive Landscape Matrix

| Feature / Dimension | Quick-Commerce Apps (Blinkit / Zepto) | Scheduled Grocery (BigBasket) | **Fruit Counter** |
|---|---|---|---|
| **Visual Tone** | Dense promo tiles, loud discounts | Utilitarian catalog grid | Editorial calm, per-fruit color theming |
| **Interactive 3D View** | No (flat images only) | No | **Yes — real-time 3D WebGL for all 30 fruits** |
| **Consistent Unit Toggle (`1 pc` / `500 g` / `1 kg`)** | Inconsistent per SKU | Partial | **Yes — universal with piece/weight notes** |
| **Origin / GI Tag & Seasonality** | Minimal | Occasional | **Yes — state, GI tag, Peak Now filter, Hindi name** |
| **Nutrition & Taste Profile** | Rare / buried | Basic text | **Yes — Taste meters + 6-tile nutrition + care tips** |
| **Indian Payment Breadth** | Strong (UPI/Card/COD) | Strong | **Full UPI ID + QR, Live Card, Net Banking, COD** |
| **Order Grouping by Fruit** | Separate flat rows | Separate rows | **Grouped cleanly by fruit with unit pills** |

---

## 4. User Personas

### Persona 1: The Quality-First Home Buyer — *Meera Deshmukh (34, Pune)*
- **Context:** Busy product manager ordering weekly fruit boxes for her family of four.
- **Goals:** Buy authentic GI-tagged seasonal fruit (Ratnagiri Alphonso, Mahabaleshwar Strawberry, Purandar Sitaphal) without driving to the market.
- **Frustrations:** Receiving under-ripe or bruised fruit; not knowing how many pieces are in `500 g`.
- **Fruit Counter Match:** Origin badges, *"How to pick"* ripeness tips, piece/weight notes, and 1-click **Reorder** from Order History.

### Persona 2: The Fitness & Nutrition Planner — *Rohan Verma (26, Bengaluru)*
- **Context:** Software engineer tracking Vitamin C, potassium, calories, and daily smoothies.
- **Goals:** Fast daily orders of bananas, kiwis, avocados, oranges, and tender coconut with transparent nutrition facts.
- **Frustrations:** Switching tabs to Google macros; cluttered promo pop-ups slowing down checkout.
- **Fruit Counter Match:** Per-100 g Nutrition grid, Taste Profile bars, quick `+ Add` right inside the Catalog grid, and instant **Mobile OTP + UPI** checkout.

### Persona 3: The Curious Explorer — *Ananya Iyer (22, Mumbai)*
- **Context:** Design student who loves discovering seasonal & exotic Indian fruits (*Kamalam*, *Jamun*, *Purandar Anjeer*, *Ziro Kiwi*).
- **Goals:** Enjoyable browsing experience where she can learn about fruit origins and buy single-piece tasters before ordering a full kg.
- **Frustrations:** Intimidating `1 kg` minimums on expensive exotic fruits; sterile shopping apps.
- **Fruit Counter Match:** `1 piece` taster option, real-time **3D Live** inspection modal, *"DID YOU KNOW?"* botanical cards, and vibrant editorial photography.

---

## 5. "How Might We" (HMW) Design Questions
1. *How might we* bring the confidence of holding a fruit in your hand to a digital screen? → **Real-time 3D WebGL viewer + tactile studio photos.**
2. *How might we* eliminate unit-price confusion across India’s diverse fruit sizes? → **Unified `1 piece` / `500 g` / `1 kg` pill selector with real weight equivalents.**
3. *How might we* celebrate India’s regional fruit heritage without cluttering checkout? → **Progressive disclosure: crisp hero purchase controls above, rich origin/taste/nutrition cards below.**
4. *How might we* make checkout feel fast, trustworthy, and unmistakably Indian? → **Dedicated UPI ID & QR, live card preview, popular Indian banks, COD, and transparent promo chips (`FIRST50`, `FRESH10`).**
