# Motion & Real-Time 3D Guidelines

## 1. Motion Philosophy
Fruit Counter’s motion language is inspired by **placing fresh fruit on a wooden counter** — crisp, calm, tactile, and unhurried. Zero bouncy cartoon overshoots, zero jarring cuts.

## 2. Animation Tokens (`framer-motion`)

| Interaction | Type | Parameters | Purpose |
|---|---|---|---|
| **Page / Fruit Switch** | Ease-out cubic bezier | `duration: 0.35s`, `ease: [0.22, 1, 0.36, 1]`, `y: 12 → 0`, `opacity: 0 → 1` | Editorial calm transition when switching Home, Catalog, Auth, or Fruit Detail |
| **Slide-over Drawers** (Cart, Orders, Profile) | Spring | `damping: 32`, `stiffness: 320` | Responsive physical glide with crisp settle and zero wobble |
| **Modals** (3D Preview, Checkout) | Spring | `damping: 28`, `stiffness: 320`, `scale: 0.94 → 1` | Draws focus cleanly to inspection or checkout context |
| **Primary CTA Arrow** | CSS Transition | `translate-x-1`, `300ms` | Directional invitation forward into shopping / checkout |
| **Card Hover Lift** | CSS Transition | `translateY(-4px)`, `300ms` | Tactile pick-up affordance across 30-fruit catalog cards |
| **Taste Profile Meters** | Ease-out | `width: 0 → target%`, `duration: 0.65s` | Visually teaches Sweetness / Tartness / Juiciness on arrival |
| **Studio Photo Hover** | CSS Transform | `scale: 1 → 1.03–1.04`, `500–700ms` | Subtle editorial zoom without crop disorientation |
| **Press Feedback** | Active Scale | `scale: 0.98–0.99` | Instant tactile tap confirmation on mobile & desktop |

---

## 3. Real-Time 3D Fruit Viewer Guidelines (`Three.js`)

### Lighting & Material Standards
- **Environment Reflections:** `PMREMGenerator` + `RoomEnvironment` creates soft studio reflections matching real editorial photography — no harsh point-light hotspots.
- **3-Point Studio Rig:**
  - Key Light: Warm daylight `#FFFAF0`, intensity `2.1`, top-right-front `(3.5, 5, 4)`
  - Fill Light: Cool soft sky `#EEF4FF`, intensity `0.85`, left `(-4, 1.5, 2)`
  - Rim Light: Pure white `#FFFFFF`, intensity `1.15`, back-top `(-1.5, 3, -4)` to separate fruit silhouettes from colored backdrops
  - Hemisphere Light: Sky `#FFFFFF` / Ground `#80786C`, intensity `0.7`
- **Tone Mapping:** `THREE.ACESFilmicToneMapping` at exposure `1.12` prevents blown-out highlights on glossy strawberries, grapes, and citrus peels.
- **Material Differentiation:**
  - Glossy / Clearcoat (`0.45–0.72`): Strawberry, Apple, Plum, Grapes, Jamun, Lime
  - Porous Matte (`roughness 0.42`, bump map): Orange, Mosambi, Lime
  - Velvety Fuzzy (`roughness 0.82–0.88`): Peach, Kiwi, Chikoo
  - Rough Organic (`roughness 0.62–0.78`): Pineapple, Muskmelon, Custard Apple, Jackfruit

### Camera, Framing & Controls
- **FOV:** `34°` (portrait/editorial lens compression avoids wide-angle distortion)
- **Initial Distance:** `4.35` units, clamped between `minDistance: 2.4` and `maxDistance: 6.8`
- **Idle Motion:** Gentle vertical sine bob (`±0.05` units) synchronized with radial contact shadow scale (`1 ∓ 0.045`) + smooth auto-rotation (`autoRotateSpeed: 2.4`)
- **Panning Disabled:** `enablePan = false` keeps users from accidentally dragging the fruit off-screen.
- **Mobile Rule:** Hide the `"Drag to rotate 360°"` hint pill below `640px` so zoom/play/reset controls never collide on narrow viewports.
- **Performance & Disposal:** Cap pixel ratio (`Math.min(window.devicePixelRatio, 2)`), pause/dispose geometries, materials, textures, `RoomEnvironment`, `ResizeObserver`, and `WebGLRenderer` on every fruit switch or unmount to prevent memory leaks.
- **Fallback State:** Wrap `WebGLRenderer` instantiation in `try/catch` and show a graceful message on unsupported devices.
