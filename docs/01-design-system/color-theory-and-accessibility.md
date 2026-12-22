# Color Theory & WCAG 2.1 Accessibility Audit

> All contrast ratios below were **mathematically computed** from the exact hex tokens in `design-tokens.json` using the W3C WCAG 2.1 relative luminance formula.

---

## 1. Color Psychology & Brand Strategy
Fruit Counter rejects loud, urgency-driven quick-commerce reds and neon yellows in favor of **organic warmth and botanical trust**:

- **Warm Cream (`#FBF9F5`) — Calm Hospitality:** Unlike sterile pure white (`#FFFFFF`), a faint warm linen undertone lowers eye strain, softens bold fruit photography, and makes white elevated cards (`#FFFFFF`) read as crisp paper sheets without heavy drop shadows.
- **Deep Forest Green (`#0D3829`) — Authority & Freshness:** Represents lush leaves, harvest integrity, and luxury food packaging. Used strictly for primary brand identity, conversion CTAs, active navigation, and confirmation anchors — never diluted across decorative chrome.
- **Near-Black Ink (`#101920`) — Editorial Sharpness:** A slightly cool-tinted ink creates razor-sharp contrast against warm cream (`16.9:1` AAA) while harmonizing cleanly with forest green.
- **Dynamic Per-Fruit Chromatic Energy:** The product *is* the color system. Each of the 30 Indian fruits injects its own vibrant studio hero hue and a matching **5–8% lightness-shifted pastel tint** for active unit pills, shelf highlights, and *"DID YOU KNOW?"* trivia cards.

---

## 2. The 60–30–10 Distribution Rule
- **60% — Neutral Canvas:** Warm Cream (`#FBF9F5`), elevated White cards (`#FFFFFF`), and subtle Hairlines (`#E6E0D4`).
- **30% — Structural Identity:** Deep Forest Green (`#0D3829`), Ink typography (`#101920`), and Slate/Muted metadata (`#52585C` / `#5C6266`).
- **10% — Dynamic Fruit Accent & Feedback:** Active fruit hero swatch (`#DC3F49`, `#FFE333`, `#F27A06`, `#0E6B1E`, etc.), pastel `tintBg`, star ratings (`#E5A323`), and toast action highlight (`#FFE333`).

---

## 3. Adaptive Fruit-Theming Formula
Every fruit defines a **6-token theme object** (`FruitTheme`):
1. `heroBg` — High-chroma studio backdrop (saturated for energy & product separation).
2. `heroBgSecondary` — Deeper radial edge stop (`15–22%` darker) for subtle studio vignette depth in 3D & SVG cards.
3. `accent` — Mid-dark brand tone for animated Taste Profile meters and highlights.
4. `tintBg` — Soft pastel (`~92–95%` luminance) used for active unit pills, active shelf cards, and *"DID YOU KNOW?"* backgrounds.
5. `tintBorder` — Focused `1px` border color defining the active card/pill without harsh black outlines.
6. `labelText` — **WCAG-hardened darkened hue** (`≥5.9:1` contrast) guaranteeing every uppercase eyebrow and *"Viewing now"* text passes AA or AAA on its corresponding `tintBg`!

---

## 4. Verified WCAG 2.1 Contrast Audit Table

### Brand, Neutral & Semantic Pairs
| Pairing (Foreground on Background) | Ratio | WCAG Grade | Usage |
|---|---:|---|---|
| Ink `#101920` on Cream `#FBF9F5` | **16.90 : 1** | **AAA** | Primary headlines, hero copy |
| Ink `#101920` on White `#FFFFFF` | **17.77 : 1** | **AAA** | Card titles, prices, drawer headings |
| Forest `#0D3829` on Cream `#FBF9F5` | **12.37 : 1** | **AAA** | Brand wordmark, links, active icons |
| Cream `#FBF9F5` on Forest `#0D3829` | **12.37 : 1** | **AAA** | Primary CTA buttons, cart count badge |
| White `#FFFFFF` on Forest Hover `#08291E` | **15.60 : 1** | **AAA** | Primary CTA hover state |
| Forest `#0D3829` on Mint `#E8F1EC` | **11.29 : 1** | **AAA** | Selected chips, coupon badges, sample address pill |
| Toast Link `#FFE333` on Forest `#0D3829` | **10.09 : 1** | **AAA** | *"View cart"* action link inside toast |
| Muted `#5C6266` on Cream `#FBF9F5` | **5.88 : 1** | **AA** | Eyebrows, unit notes, footer |
| Muted `#5C6266` on White `#FFFFFF` | **6.19 : 1** | **AA** | Drawer & card supporting text |
| Subtle `#6B7175` on White `#FFFFFF` | **4.95 : 1** | **AA** | Card index numbers, origin labels |
| Success `#1E5B2D` on Mint `#EFF6F1` | **7.38 : 1** | **AAA** | Demo-safe banners, coupon savings |
| Warning `#7A4B08` on Amber `#FDF3DC` | **6.71 : 1** | **AA** | Demo OTP notice, forgot-password note |
| Error `#A22933` on Rose `#FCEBEC` | **6.28 : 1** | **AA** | Form validation errors, Sign out button |
| Placeholder `#8A9094` on White `#FFFFFF` | **3.23 : 1** | **AA Large / UI** | Input placeholder hint only (never critical info) |

### Fruit Tint Label Pairs (Always AA / AAA)
| Fruit Theme Pair | Ratio | WCAG Grade |
|---|---:|---|
| Strawberry `#9B2D39` on Tint `#F9ECEE` | **6.46 : 1** | **AA** |
| Pineapple `#3A5842` on Tint `#EEF2EC` | **6.99 : 1** | **AA** |
| Banana `#6F580D` on Tint `#FBF5DC` | **6.24 : 1** | **AA** |
| Orange `#8C430E` on Tint `#FBF0E4` | **6.39 : 1** | **AA** |
| Lime `#1A5228` on Tint `#EBF3EC` | **8.14 : 1** | **AAA** |
| Alphonso Mango `#8C4D06` on Tint `#FDF3DC` | **5.99 : 1** | **AA** |
| Dragon Fruit `#871645` on Tint `#FAECF2` | **8.22 : 1** | **AAA** |
| Black Grapes `#49255F` on Tint `#F3EEF6` | **10.72 : 1** | **AAA** |

### Hero Backdrop Contrast Findings & Mitigation
| Hero Backdrop Pairing | Ratio | Finding & Design Decision |
|---|---:|---|
| Ink `#101920` on Banana `#FFE333` | **13.78 : 1** | **AAA** — Dark controls read sharply |
| Ink `#101920` on Pineapple `#EFECE6` | **15.07 : 1** | **AAA** — Dark controls read sharply |
| White `#FFFFFF` on Lime `#0E6B1E` | **6.69 : 1** | **AA** — Marked `isDarkHero: true` |
| White `#FFFFFF` on Strawberry `#DC3F49` | **4.33 : 1** | **AA Large / UI** — Top pills sit inside solid white capsules (`bg-white/95`) for AAA readability |
| White `#FFFFFF` on Orange `#F27A06` | **2.78 : 1** | **Caution (<3:1)** — **Mitigated by design:** All text badges/toggles over Orange sit inside solid white capsules (`#101920` on `#FFFFFF`, `17.77:1`), never raw white text on orange |

---

## 5. Color-Blindness & Non-Color Cues
- **Never rely on color alone:** Active fruit shelf cards display explicit text **`"Viewing now"`** (not just a colored border); active unit pills add border thickness/tint contrast; form errors show rose background + clear message text; order tracking steps use distinct icons + bold active weight.
- **Dark Mode Readiness (Future v2):** Using CSS custom properties (`tokens.css`), inverting Cream/Ink/Hairline while darkening `tintBg` to `12–16%` alpha overlays preserves the exact 6-token per-fruit theming system cleanly.
