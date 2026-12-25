const fs = require("fs");
const path = require("path");

const srcHtml = "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\showreel_source.html";
const outHtml = "C:\\Users\\visha\\.gemini\\antigravity\\scratch\\fruit-counter-video\\showreel_enhanced.html";

const IMG = "file:///C:/Users/visha/.gemini/antigravity/scratch/fruit-counter/public/images";
const SCR = "file:///C:/Users/visha/.gemini/antigravity/scratch/fruit-counter/fruit%20counter%20images";
const BLD = "file:///C:/Users/visha/.gemini/antigravity/scratch/fruit-counter-video/render";

let html = fs.readFileSync(srcHtml, "utf8");

// 1. Add capture-mode CSS override: pure edge-to-edge 1080x1080, zero chrome, crisp fonts
const captureCss = `
    /* CAPTURE MODE OVERRIDE — Pure edge-to-edge 1080x1080 master */
    html, body {
      width: 1080px !important;
      height: 1080px !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
      background: #FBF9F5 !important;
    }
    .player-shell {
      width: 1080px !important;
      height: 1080px !important;
      padding: 0 !important;
      margin: 0 !important;
      display: block !important;
    }
    .stage-viewport {
      width: 1080px !important;
      height: 1080px !important;
      display: block !important;
    }
    .stage-frame {
      width: 1080px !important;
      height: 1080px !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      transition: none !important;
    }
    .stage-scaler {
      width: 1080px !important;
      height: 1080px !important;
      transform: none !important;
    }
    .chrome-bar, .start-overlay, .token-hud {
      display: none !important;
      visibility: hidden !important;
    }
    .logo-blend {
      mix-blend-mode: multiply;
    }
    .photo-cover {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .bg-ken {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      will-change: transform;
      transform-origin: center center;
    }
  </style>`;
html = html.replace("  </style>", captureCss);

// 2. Beat 3 (s3) — Real smiling fruit-basket logo + editorial wordmark lock
html = html.replace(
  `<div id="s3-lock" style="display:flex; align-items:center; gap:26px; position:absolute; opacity:0;">
                <div style="width:94px; height:94px; border-radius:9999px; background:#0D3829; color:#FBF9F5; display:flex; align-items:center; justify-content:center; font-family:var(--fc-font-brand); font-style:italic; font-size:52px; box-shadow:0 16px 36px rgba(13,56,41,0.2);">F</div>
                <span class="brand-serif" style="font-size:88px; color:#101920; letter-spacing:-0.025em;">Fruit Counter</span>
              </div>`,
  `<div id="s3-lock" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; position:absolute; opacity:0;">
                <img src="${IMG}/logo.webp" alt="Fruit Counter Logo" class="logo-blend" style="width:360px; height:360px; object-fit:contain;" />
                <div class="mono" style="font-size:15px; letter-spacing:0.18em; color:#0D3829; margin-top:-12px;">FRESH MARKET · 30 INDIAN FRUITS · INR</div>
              </div>`
);

// 3. Beat 11 (s11) — Photorealistic Nano Banana studio fruit gallery instead of vector SVGs!
const s11New = `<section class="scene" id="s11">
            <!-- Panel 0: Strawberry Glossy Studio Macro -->
            <div id="s11-p0" style="position:absolute; inset:0; background:#E63B48; overflow:hidden;">
              <img class="bg-ken" src="${IMG}/strawberry.jpg" alt="Strawberry studio macro" />
              <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,25,32,0.16) 0%, transparent 35%, rgba(16,25,32,0.28) 100%);"></div>
              <div class="mono" style="position:absolute; top:48px; left:48px; background:rgba(255,255,255,0.92); color:#101920; padding:8px 18px; border-radius:9999px; font-size:13px; letter-spacing:0.12em;">STUDIO MATERIAL 01 / 04</div>
              <div class="mono" style="position:absolute; bottom:48px; left:48px; background:#FFFFFF; color:#101920; padding:12px 24px; border-radius:9999px; font-size:16px; box-shadow:0 14px 36px rgba(0,0,0,0.2);">STRAWBERRY · Glossy Clearcoat 0.45–0.72 · #DC3F49</div>
            </div>
            <!-- Panel 1: Orange Porous Citrus -->
            <div id="s11-p1" style="position:absolute; inset:0; background:#F27A06; overflow:hidden; opacity:0;">
              <img class="bg-ken" src="${IMG}/orange.jpg" alt="Nagpur orange studio" />
              <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,25,32,0.14) 0%, transparent 35%, rgba(16,25,32,0.28) 100%);"></div>
              <div class="mono" style="position:absolute; top:48px; left:48px; background:rgba(255,255,255,0.92); color:#101920; padding:8px 18px; border-radius:9999px; font-size:13px; letter-spacing:0.12em;">STUDIO MATERIAL 02 / 04</div>
              <div class="mono" style="position:absolute; bottom:48px; left:48px; background:#FFFFFF; color:#101920; padding:12px 24px; border-radius:9999px; font-size:16px; box-shadow:0 14px 36px rgba(0,0,0,0.2);">ORANGE · Porous Matte · Roughness 0.42 · Bump Map</div>
            </div>
            <!-- Panel 2: Pineapple Rough Organic -->
            <div id="s11-p2" style="position:absolute; inset:0; background:#EFECE6; overflow:hidden; opacity:0;">
              <img class="bg-ken" src="${IMG}/pineapple.jpg" alt="Kerala pineapple studio" />
              <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,25,32,0.10) 0%, transparent 35%, rgba(16,25,32,0.22) 100%);"></div>
              <div class="mono" style="position:absolute; top:48px; left:48px; background:rgba(255,255,255,0.92); color:#101920; padding:8px 18px; border-radius:9999px; font-size:13px; letter-spacing:0.12em;">STUDIO MATERIAL 03 / 04</div>
              <div class="mono" style="position:absolute; bottom:48px; left:48px; background:#FFFFFF; color:#101920; padding:12px 24px; border-radius:9999px; font-size:16px; box-shadow:0 14px 36px rgba(0,0,0,0.2);">PINEAPPLE · Rough Organic · Roughness 0.62–0.78</div>
            </div>
            <!-- Panel 3: Banana Sunny Studio -->
            <div id="s11-p3" style="position:absolute; inset:0; background:#FFE333; overflow:hidden; opacity:0;">
              <img class="bg-ken" src="${IMG}/banana.jpg" alt="Robusta banana studio" />
              <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,25,32,0.10) 0%, transparent 35%, rgba(16,25,32,0.22) 100%);"></div>
              <div class="mono" style="position:absolute; top:48px; left:48px; background:#101920; color:#FFE333; padding:8px 18px; border-radius:9999px; font-size:13px; letter-spacing:0.12em;">STUDIO MATERIAL 04 / 04</div>
              <div class="mono" style="position:absolute; bottom:48px; left:48px; background:#101920; color:#FFE333; padding:12px 24px; border-radius:9999px; font-size:16px;">BANANA · ACESFilmic · Exposure 1.12 · FOV 34°</div>
            </div>
          </section>`;
html = html.replace(/<section class="scene" id="s11">[\s\S]*?<\/section>/, s11New);

// 4. Beat 12 (s12) — Upgrade stage 4 (Studio Art) & stage 5 (Catalog Card) with real strawberry photos!
html = html.replace(
  `<div id="s12-4" style="text-align:center;">
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <ellipse cx="70" cy="126" rx="38" ry="8" fill="#101920" opacity="0.14"/>
                  <path d="M70,118 C40,104 28,70 36,48 C42,32 58,32 70,36 C82,32 98,32 104,48 C112,70 100,104 70,118Z" fill="url(#g-straw)"/>
                  <path d="M70,36 C56,16 40,22 34,36 C50,36 60,40 70,36Z" fill="#1E5B2D"/>
                  <path d="M70,36 C84,16 100,22 106,36 C90,36 80,40 70,36Z" fill="#144520"/>
                  <ellipse cx="52" cy="58" rx="10" ry="18" transform="rotate(-15 52 58)" fill="url(#g-spec)"/>
                </svg>
                <div class="mono" style="font-size:12px; color:#6B7175; margin-top:8px;">Studio Art</div>
              </div>`,
  `<div id="s12-4" style="text-align:center;">
                <div style="width:146px; height:146px; border-radius:28px; overflow:hidden; box-shadow:0 18px 42px rgba(16,25,32,0.16); border:2px solid #FFFFFF; margin:0 auto;">
                  <img src="${IMG}/strawberry-cut.jpg" alt="Halved strawberry studio" class="photo-cover" />
                </div>
                <div class="mono" style="font-size:12px; color:#6B7175; margin-top:12px;">Studio Cut</div>
              </div>`
);

html = html.replace(
  `<svg width="110" height="110" viewBox="0 0 140 140"><path d="M70,120 C38,104 26,68 34,46 C40,28 58,28 70,34 C82,28 100,28 106,46 C114,68 102,104 70,120Z" fill="#B91C2A"/><path d="M70,34 C54,14 38,20 32,36 C48,36 58,40 70,34Z" fill="#1E5B2D"/><path d="M70,34 C86,14 102,20 108,36 C92,36 82,40 70,34Z" fill="#144520"/></svg>`,
  `<img src="${IMG}/strawberry.jpg" alt="Strawberry" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;" />`
);
// Ensure badges on s12-5 card stay on top of the photo
html = html.replace(
  `<span class="mono" style="position:absolute; top:12px; left:12px; background:#FFFFFF; color:#101920; font-size:11px; padding:3px 9px; border-radius:9999px;">01</span>`,
  `<span class="mono" style="position:absolute; top:12px; left:12px; z-index:2; background:#FFFFFF; color:#101920; font-size:11px; padding:3px 9px; border-radius:9999px; box-shadow:0 4px 12px rgba(0,0,0,0.12);">01</span>`
);
html = html.replace(
  `<span class="mono" style="position:absolute; top:12px; right:12px; background:#FFFFFF; color:#101920; font-size:11px; padding:3px 9px; border-radius:9999px;">3D</span>`,
  `<span class="mono" style="position:absolute; top:12px; right:12px; z-index:2; background:#FFFFFF; color:#101920; font-size:11px; padding:3px 9px; border-radius:9999px; box-shadow:0 4px 12px rgba(0,0,0,0.12);">3D</span>`
);
html = html.replace(
  `<span class="mono" style="position:absolute; bottom:12px; left:12px; background:#FFFFFF; color:#101920; font-size:10px; padding:3px 8px; border-radius:9999px;">GI</span>`,
  `<span class="mono" style="position:absolute; bottom:12px; left:12px; z-index:2; background:#FFFFFF; color:#101920; font-size:10px; padding:3px 8px; border-radius:9999px; box-shadow:0 4px 12px rgba(0,0,0,0.12);">GI</span>`
);

// 5. Beat 16 (s16) — Real macro fruit photography behind frosted glass elevation hierarchy (Airbnb ocean-glass vibe!)
const s16New = `<section class="scene" id="s16">
            <!-- Backdrop A: Real Strawberry Macro + Frosted Glass Elevation Cards -->
            <div id="s16-a" style="position:absolute; inset:0; overflow:hidden; padding:72px; display:flex; flex-direction:column; justify-content:space-between;">
              <img src="${IMG}/strawberry-cut.jpg" alt="" class="photo-cover" style="position:absolute; inset:0; z-index:0; filter:saturate(1.08) brightness(0.86);" />
              <div style="position:absolute; inset:0; z-index:1; background:linear-gradient(180deg, rgba(16,25,32,0.44) 0%, rgba(16,25,32,0.22) 50%, rgba(16,25,32,0.52) 100%);"></div>
              <div class="mono" style="position:relative; z-index:2; font-size:17px; letter-spacing:0.16em; color:#FFFFFF;">ELEVATION &amp; GLASS MATERIALS · STRAWBERRY MACRO</div>
              <div style="position:relative; z-index:2; display:grid; grid-template-columns:repeat(5, 1fr); gap:14px;">
                <div style="background:rgba(255,255,255,0.14); backdrop-filter:blur(6px); border:1px solid rgba(255,255,255,0.3); border-radius:20px; padding:24px 16px; color:#FFFFFF; height:170px; display:flex; flex-direction:column; justify-content:space-between;"><div class="mono" style="font-size:12px;">01</div><div><div style="font-size:17px; font-weight:600;">Ultra Thin</div><div class="mono" style="font-size:11px; opacity:0.8; margin-top:4px;">Blur 6px</div></div></div>
                <div style="background:rgba(255,255,255,0.26); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.35); border-radius:20px; padding:24px 16px; color:#FFFFFF; height:170px; display:flex; flex-direction:column; justify-content:space-between;"><div class="mono" style="font-size:12px;">02</div><div><div style="font-size:17px; font-weight:600;">Thin Light</div><div class="mono" style="font-size:11px; opacity:0.8; margin-top:4px;">Blur 12px</div></div></div>
                <div style="background:rgba(255,255,255,0.72); backdrop-filter:blur(18px); border-radius:20px; padding:24px 16px; color:#101920; height:170px; transform:translateY(-10px); box-shadow:0 18px 40px rgba(16,25,32,0.2); display:flex; flex-direction:column; justify-content:space-between;"><div class="mono" style="font-size:12px; color:#9B2D39;">03</div><div><div style="font-size:17px; font-weight:600;">Regular</div><div class="mono" style="font-size:11px; color:#52585C; margin-top:4px;">Hover -4px</div></div></div>
                <div style="background:rgba(255,255,255,0.94); border-radius:20px; padding:24px 16px; color:#101920; height:170px; box-shadow:0 24px 60px rgba(16,25,32,0.28); display:flex; flex-direction:column; justify-content:space-between;"><div class="mono" style="font-size:12px; color:#0D3829;">04</div><div><div style="font-size:17px; font-weight:600;">Thick Light</div><div class="mono" style="font-size:11px; color:#52585C; margin-top:4px;">Hero Spot</div></div></div>
                <div style="background:rgba(13,56,41,0.92); backdrop-filter:blur(16px); border:1px solid rgba(255,227,51,0.25); border-radius:20px; padding:24px 16px; color:#FBF9F5; height:170px; box-shadow:0 20px 44px rgba(13,56,41,0.45); display:flex; flex-direction:column; justify-content:space-between;"><div class="mono" style="font-size:12px; color:#FFE333;">05</div><div><div style="font-size:17px; font-weight:600;">Extra Thick</div><div class="mono" style="font-size:11px; color:#D4E4DA; margin-top:4px;">CTA Anchor</div></div></div>
              </div>
              <div style="position:relative; z-index:2; background:rgba(16,25,32,0.58); backdrop-filter:blur(16px); border:1px solid rgba(255,255,255,0.16); border-radius:24px; padding:32px; display:flex; justify-content:space-between; align-items:center; color:#FFFFFF;">
                <span style="font-size:24px; font-weight:600;">White on Strawberry #DC3F49 → Capsule</span>
                <span class="mono" style="font-size:24px; color:#FFE333;">4.33:1 → 17.77:1</span>
              </div>
            </div>

            <!-- Backdrop B: Real Orange Macro + WCAG Morph -->
            <div id="s16-b" style="position:absolute; inset:0; overflow:hidden; padding:72px; display:flex; flex-direction:column; justify-content:space-between; opacity:0;">
              <img src="${IMG}/orange-cut.jpg" alt="" class="photo-cover" style="position:absolute; inset:0; z-index:0; filter:saturate(1.06) brightness(0.84);" />
              <div style="position:absolute; inset:0; z-index:1; background:linear-gradient(180deg, rgba(16,25,32,0.48) 0%, rgba(16,25,32,0.28) 50%, rgba(16,25,32,0.56) 100%);"></div>
              <div class="mono" style="position:relative; z-index:2; font-size:17px; letter-spacing:0.16em; color:#FFFFFF;">WCAG 2.1 MATHEMATICAL AUDIT · VERIFIED</div>
              <div style="position:relative; z-index:2; background:rgba(16,25,32,0.62); backdrop-filter:blur(18px); border:1px solid rgba(255,255,255,0.18); border-radius:28px; padding:42px; display:flex; align-items:center; justify-content:space-between; gap:20px;">
                <div id="s16-pill" style="padding:18px 34px; border-radius:9999px; font-size:28px; font-weight:700;">FRUIT 04 / 30 • ORANGE</div>
                <div id="s16-ratio" class="mono tabular" style="font-size:36px; font-weight:500;">2.78:1 CAUTION</div>
              </div>
              <div style="position:relative; z-index:2; display:grid; grid-template-columns:repeat(2, 1fr); gap:16px;">
                <div style="background:rgba(251,249,245,0.96); color:#101920; border-radius:18px; padding:20px 26px; display:flex; justify-content:space-between;"><span>Ink on Cream</span><strong class="mono" style="color:#1E5B2D;">16.90:1 AAA</strong></div>
                <div style="background:rgba(13,56,41,0.94); color:#FBF9F5; border-radius:18px; padding:20px 26px; display:flex; justify-content:space-between;"><span>Forest on Cream</span><strong class="mono" style="color:#FFE333;">12.37:1 AAA</strong></div>
                <div style="background:rgba(252,235,236,0.95); color:#A22933; border-radius:18px; padding:20px 26px; display:flex; justify-content:space-between;"><span>Error Banner</span><strong class="mono">6.28:1 AA</strong></div>
                <div style="background:rgba(243,238,246,0.95); color:#49255F; border-radius:18px; padding:20px 26px; display:flex; justify-content:space-between;"><span>Black Grapes Label</span><strong class="mono">10.72:1 AAA</strong></div>
              </div>
            </div>
          </section>`;
html = html.replace(/<section class="scene" id="s16">[\s\S]*?<\/section>/, s16New);

// 6. Beat 18 (s18) — Real Photography & App Screenshots Bento Collage Wall (Airbnb ref_10!)
const s18New = `<section class="scene" id="s18">
            <div id="s18-wall" style="position:absolute; inset:-40px; padding:52px; display:grid; grid-template-columns:repeat(4,1fr); grid-template-rows:repeat(3,1fr); gap:18px; will-change:transform;">
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#FFE333;">
                <img src="${IMG}/banana.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(16,25,32,0.05), rgba(16,25,32,0.62)); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; background:#FFFFFF; color:#101920; padding:4px 10px; border-radius:9999px; align-self:flex-start;">HOME HERO</span>
                  <div class="editorial" style="font-size:38px; color:#FFFFFF; line-height:1;">Find your fresh pick.</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#DC3F49;">
                <img src="${IMG}/strawberry.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent, rgba(16,25,32,0.58)); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:#FFFFFF;">01 / 30</span>
                  <div class="editorial" style="font-size:38px; color:#FFFFFF;">Strawberry</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; border:1.5px solid #E6E0D4; background:#FBF9F5; display:flex; align-items:center; justify-content:center; padding:12px;">
                <img src="${SCR}/01-home-screen.png" alt="" style="width:100%; height:100%; object-fit:contain; border-radius:12px; display:block;" />
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#E8F1EC; border:1.5px solid #D4E4DA;">
                <img src="${IMG}/alphonso-mango.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 40%, rgba(16,25,32,0.65)); padding:22px; display:flex; flex-direction:column; justify-content:flex-end;">
                  <div style="font-size:24px; font-weight:700; color:#FFE333;">Alphonso GI</div>
                  <div class="mono" style="font-size:12px; color:#FFFFFF;">Ratnagiri · ₹650/doz</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; grid-column:span 2; box-shadow:0 18px 40px rgba(16,25,32,0.12);">
                <img src="${BLD}/preview_shot_b_hero.png" alt="" class="photo-cover" />
                <div style="position:absolute; left:22px; bottom:18px; background:rgba(13,56,41,0.9); color:#FFE333; padding:8px 16px; border-radius:9999px; font-family:var(--fc-font-mono); font-size:12px;">BLENDER 3D · SHOWREEL ENGINE</div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#FFFFFF; border:1.5px solid #E6E0D4; padding:24px; display:flex; flex-direction:column; justify-content:space-between;">
                <span class="mono" style="font-size:12px; color:#6B7175;">NUTRITION</span>
                <div class="tabular" style="font-size:40px; font-weight:700; color:#101920;">32 kcal</div>
                <div style="height:10px; background:#F5F2EB; border-radius:9999px;"><div style="width:78%; height:100%; background:#0D3829; border-radius:9999px;"></div></div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#F27A06;">
                <img src="${IMG}/orange.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 35%, rgba(16,25,32,0.62)); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:#FFFFFF;">NAGPUR</span>
                  <div class="tabular" style="font-size:36px; font-weight:700; color:#FFFFFF;">₹135/kg</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; border:1.5px solid #E6E0D4; background:#FBF9F5; display:flex; align-items:center; justify-content:center; padding:8px;">
                <img src="${SCR}/13-cart-drawer-populated.png" alt="" style="width:100%; height:100%; object-fit:cover; object-position:right top; border-radius:18px; display:block;" />
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#4A2C5E;">
                <img src="${IMG}/black-grapes.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 30%, rgba(34,16,46,0.78)); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; color:#FFE333;">10.72:1 AAA</span>
                  <div class="editorial" style="font-size:34px; color:#FFFFFF;">Black Grapes</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#D83B7B;">
                <img src="${IMG}/dragon-fruit.jpg" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 35%, rgba(16,25,32,0.68)); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
                  <span class="mono" style="font-size:11px; background:rgba(16,25,32,0.72); color:#FFFFFF; padding:4px 10px; border-radius:9999px; align-self:flex-start;">EXOTIC</span>
                  <div class="editorial" style="font-size:34px; color:#FFFFFF;">Dragon Fruit</div>
                </div>
              </div>
              <div style="position:relative; border-radius:26px; overflow:hidden; background:#0D3829;">
                <img src="${BLD}/preview_hero_frame.png" alt="" class="photo-cover" />
                <div style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 40%, rgba(13,56,41,0.82)); padding:22px; display:flex; flex-direction:column; justify-content:flex-end;">
                  <div style="font-size:24px; font-weight:700; color:#FFE333;">Free ≥ ₹499</div>
                  <div class="mono" style="font-size:11px; color:#FBF9F5;">Morning Harvest</div>
                </div>
              </div>
            </div>
          </section>`;
html = html.replace(/<section class="scene" id="s18">[\s\S]*?<\/section>/, s18New);

// 7. Beat 19 (s19) — Center Forest tile features real crisp fruit-basket logo pill
html = html.replace(
  `<span class="brand-serif" style="font-style:italic; font-size:112px; line-height:1;">F</span>
                <span class="mono" style="font-size:20px; letter-spacing:0.16em;">₹ INR</span>`,
  `<div style="width:170px; height:170px; border-radius:36px; background:#FFFFFF; display:flex; align-items:center; justify-content:center; padding:12px; margin-bottom:14px; box-shadow:0 10px 24px rgba(0,0,0,0.2);">
                  <img src="${IMG}/logo.webp" alt="" style="width:100%; height:100%; object-fit:contain;" />
                </div>
                <span class="mono" style="font-size:22px; letter-spacing:0.16em;">₹ INR · 30</span>`
);

// 8. Beat 20 (s20) — Real smiling fruit-basket logo end card!
html = html.replace(
  `<div id="s20-mark" style="width:154px; height:154px; border-radius:9999px; background:#0D3829; color:#FBF9F5; display:flex; align-items:center; justify-content:center; font-family:var(--fc-font-brand); font-style:italic; font-size:86px; box-shadow:0 22px 54px rgba(13,56,41,0.22);">
                F
              </div>
              <div id="s20-title" class="brand-serif" style="font-size:86px; color:#101920; letter-spacing:-0.025em; margin-top:34px;">Fruit Counter</div>
              <div id="s20-sub" class="mono" style="font-size:17px; letter-spacing:0.18em; color:#5C6266; margin-top:16px;">
                DESIGN SYSTEM v1.0.0 · 30 FRUITS · INR · WCAG 2.1 AA/AAA
              </div>`,
  `<div id="s20-mark" style="display:flex; align-items:center; justify-content:center;">
                <img src="${IMG}/logo.webp" alt="Fruit Counter" class="logo-blend" style="width:420px; height:420px; object-fit:contain;" />
              </div>
              <div id="s20-title" class="brand-serif" style="font-size:52px; color:#0D3829; letter-spacing:-0.02em; margin-top:-12px;">Design System Showcase</div>
              <div id="s20-sub" class="mono" style="font-size:17px; letter-spacing:0.18em; color:#5C6266; margin-top:14px;">
                v1.0.0 · 30 INDIAN FRUITS · INR · BLENDER 3D · WCAG 2.1
              </div>`
);

// 9. Upgrade S5 Fanned 5-Screen Deck in JS to render real captured screenshots!
html = html.replace(
  `const screens = [
          { title: "All 30 Fruits", sub: "Catalog Grid · 4-col", bg: "#0D3829", fg: "#FBF9F5", tag: "CATALOG" },
          { title: "Pineapple", sub: "02 / 30 · GI Kerala", bg: "#EFECE6", fg: "#2F553C", tag: "GI TAG" },
          { title: "Find your fresh pick.", sub: "Home Hero · Banana", bg: "#FFE333", fg: "#101920", tag: "FEATURED" },
          { title: "Strawberry", sub: "01 / 30 · Mahabaleshwar", bg: "#DC3F49", fg: "#FFFFFF", tag: "GI TAG" },
          { title: "Orange", sub: "04 / 30 · Nagpur Santra", bg: "#F27A06", fg: "#FFFFFF", tag: "CITRUS" }
        ];
        screens.forEach((sc) => {
          const card = document.createElement("div");
          card.className = "deck-card";
          card.style.cssText = \`
            position:absolute; width:390px; height:490px; background:#FFFFFF;
            border-radius:26px; border:1.5px solid #E6E0D4; padding:18px;
            box-shadow:0 24px 60px rgba(16,25,32,0.14);
            display:flex; flex-direction:column; gap:14px; will-change:transform;
          \`;
          card.innerHTML = \`
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0 4px;">
              <span style="width:18px; height:18px; border-radius:9999px; background:#0D3829;"></span>
              <span style="font-family:var(--fc-font-mono); font-size:10px; color:#5C6266;">\${sc.tag}</span>
            </div>
            <div style="flex:1; border-radius:16px; background:\${sc.bg}; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
              <span style="font-family:var(--fc-font-mono); font-size:10px; background:rgba(255,255,255,0.92); color:#101920; padding:4px 10px; border-radius:9999px; align-self:flex-start;">\${sc.sub}</span>
              <span style="font-family:var(--fc-font-editorial); font-size:44px; color:\${sc.fg}; line-height:1;">\${sc.title}</span>
            </div>
            <div style="height:10px; width:74%; background:#F5F2EB; border-radius:9999px;"></div>
            <div style="height:10px; width:46%; background:#E6E0D4; border-radius:9999px;"></div>
          \`;
          deck.appendChild(card);
        });`,
  `const screens = [
          { title: "All 30 Fruits", sub: "Catalog · 4-col", img: "${SCR}/10-all-fruits-catalog.png", tag: "CATALOG", dot: "#0D3829" },
          { title: "Pineapple", sub: "02 / 30 · Kerala", img: "${SCR}/04-fruit-detail-pineapple.png", tag: "GI TAG", dot: "#2F553C" },
          { title: "Home Market", sub: "Hero · Banana", img: "${SCR}/01-home-screen.png", tag: "HOME", dot: "#E5A323" },
          { title: "Strawberry", sub: "01 / 30 · Mahabaleshwar", img: "${SCR}/03-fruit-detail-strawberry.png", tag: "BERRY", dot: "#DC3F49" },
          { title: "Orange", sub: "04 / 30 · Nagpur", img: "${SCR}/06-fruit-detail-orange.png", tag: "CITRUS", dot: "#F27A06" }
        ];
        screens.forEach((sc) => {
          const card = document.createElement("div");
          card.className = "deck-card";
          card.style.cssText = \`
            position:absolute; width:560px; height:406px; background:#FFFFFF;
            border-radius:24px; border:1.5px solid #E6E0D4; padding:14px;
            box-shadow:0 28px 66px rgba(16,25,32,0.16);
            display:flex; flex-direction:column; gap:10px; will-change:transform;
          \`;
          card.innerHTML = \`
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0 6px;">
              <div style="display:flex; align-items:center; gap:7px;">
                <span style="width:12px; height:12px; border-radius:9999px; background:\${sc.dot};"></span>
                <span style="font-size:13px; font-weight:600; color:#101920;">\${sc.title}</span>
              </div>
              <span style="font-family:var(--fc-font-mono); font-size:10px; color:#5C6266;">\${sc.tag}</span>
            </div>
            <div style="flex:1; border-radius:16px; overflow:hidden; border:1px solid #EFEBE2; background:#FBF9F5;">
              <img src="\${sc.img}" alt="\${sc.title}" style="width:100%; height:100%; object-fit:contain; background:#FBF9F5; display:block;" />
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding:0 6px 2px;">
              <span style="font-family:var(--fc-font-mono); font-size:11px; color:#5C6266;">\${sc.sub}</span>
              <span style="font-family:var(--fc-font-mono); font-size:10px; color:#0D3829;">1440×900</span>
            </div>
          \`;
          deck.appendChild(card);
        });`
);

// 10. Remove SVG seed/pore references (since s11 is now real photos!)
html = html.replace(
  /let seeds = "";[\s\S]*?document\.getElementById\("s11-pores"\)\.innerHTML = pores;/,
  `// s11 uses real studio photography`
);
// Update s11 animation switch to Ken Burns zoom on real studio images!
html = html.replace(
  `panel.querySelector("svg").style.transform = \`scale(\${lerp(1.0, 1.1, local)})\`;`,
  `panel.querySelector("img.bg-ken").style.transform = \`scale(\${lerp(1.02, 1.12, local)})\`;`
);

// 11. Expose deterministic capture API + ready promise
html = html.replace(
  `initDOM();
      layoutStage();
      renderAt(0);`,
  `initDOM();
      layoutStage();
      renderAt(0);
      window.__DURATION = DURATION;
      window.__BEATS = BEATS;
      window.__renderAt = (t) => renderAt(t);
      window.__ready = (async () => {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res) => {
          im.onload = res;
          im.onerror = res;
        })));
        return { fonts: document.fonts ? document.fonts.size : 0, images: imgs.length, duration: DURATION };
      })();`
);

fs.writeFileSync(outHtml, html, "utf8");
console.log("Wrote enhanced showreel:", outHtml, "bytes:", Buffer.byteLength(html));
