# Fruit Counter — Showcase Videos, Blender 3D & Interactive Cutting

This folder contains the final **Design System Showreel MP4**, the **Blender 4.5.3 LTS studio renders**, verification previews, and all reproducible build scripts.

## Videos (`videos/`)
| File | Specs | Description |
| --- | --- | --- |
| `fruit_counter_design_system_showreel.mp4` | `1080×1080`, `30 fps`, `62.30s`, H.264 + AAC (`16.42 MB`) | Full 20-beat design system showreel with Google Fonts, real fruit photography, app screenshots, frosted-glass elevation, bento wall, brand logo, synthesized marimba/pad audio, and live Blender 3D splices. |
| `shot_a.mp4` | `1920×1080`, `60 fps`, `3.0s`, H.264 (`1.77 MB`) | Blender EEVEE Next studio drop of real CC0 Poly Haven scanned fruits & wicker basket. |
| `shot_b.mp4` | `1920×1080`, `60 fps`, `3.5s`, H.264 (`2.04 MB`) | Blender EEVEE Next floating app tablets with real scanned foreground fruits. |

## Previews (`previews/`)
- `preview_*.png` — Blender 3D hero stills for `shot_a` and `shot_b`.
- `showreel/` — Verification frames extracted directly from `fruit_counter_design_system_showreel.mp4`.
- `3d_app/` — Desktop (`1440×900`) and mobile (`390×844`) WebGL screenshots of real `.glb` Blender scans (`banana`, `apple`, `avocado`) and interactive cutting mode (`Cut Open`, `Swipe Cut`, `Vert / Cross`).

## Reproducible Pipeline (`scripts/`)
- `build_showreel_html.js` — Transforms `showreel_source.html` into capture-ready `showreel_enhanced.html`.
- `capture_showreel.js` — Deterministic headless Chrome CDP frame capture (`1,689` frames @ `30 fps`).
- `generate_audio.js` — Synthesizes the stereo `62.3s` marimba/pad WAV soundtrack.
- `compose_final_mp4.py` — Blender 4.5 VSE assembler & H.264/AAC MP4 encoder (splices `shot_b.mp4` at `10.6s` and `shot_a.mp4` at `29.8s`).
- `fetch_polyhaven_gltf.js` & `convert_polyhaven_to_glb.py` — Downloads CC0 Poly Haven food assets and exports normalized single-file `.glb` models into `public/models/`.
- `build_shot_a.py`, `build_shot_b.py`, `render_shot_a_mp4.py`, `render_shot_b_mp4.py` — Blender studio scene & animation builders.

## Attribution
Real photogrammetry 3D fruit meshes and studio HDRI are **CC0 Public Domain** assets from [Poly Haven](https://polyhaven.com/) (`bananas`, `food_apple_01`, `food_lime_01`, `food_pomegranate_01`, `food_avocado_01`, `food_kiwi_01`, `food_lychee_01`, `food_pears_asian_01`, `lemon`, `wicker_basket_01`, `studio_small_09.hdr`).
