import * as THREE from 'three';
import type { FruitModelType } from '../types';

export interface CutAppearance {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  juiceColor: string;
  has3DPit?: boolean;
  pitColor?: string;
  pitSize?: number;
  pitOffsetY?: number;
  clearcoat: number;
  roughness: number;
  cutHint: string;
}

function seededRand(seed: number) {
  let s = Math.abs(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createPair(
  size: number,
  drawColor: (ctx: CanvasRenderingContext2D, s: number, cx: number, cy: number, r: number) => void,
  drawBump: (ctx: CanvasRenderingContext2D, s: number, cx: number, cy: number, r: number) => void
): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const c1 = document.createElement('canvas');
  c1.width = size;
  c1.height = size;
  const ctx1 = c1.getContext('2d')!;
  drawColor(ctx1, size, size / 2, size / 2, size * 0.485);

  const c2 = document.createElement('canvas');
  c2.width = size;
  c2.height = size;
  const ctx2 = c2.getContext('2d')!;
  drawBump(ctx2, size, size / 2, size / 2, size * 0.485);

  const colorMap = new THREE.CanvasTexture(c1);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(c2);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function drawRadialCitrus(
  ctx: CanvasRenderingContext2D,
  s: number,
  cx: number,
  cy: number,
  r: number,
  rindOuter: string,
  fleshLight: string,
  fleshDeep: string,
  segments: number,
  rand: () => number
) {
  ctx.fillStyle = rindOuter;
  ctx.fillRect(0, 0, s, s);

  // Outer pith ring
  const pith = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.0);
  pith.addColorStop(0, '#FFFDF7');
  pith.addColorStop(0.76, '#FAF6EA');
  pith.addColorStop(0.88, rindOuter);
  pith.addColorStop(1, rindOuter);
  ctx.fillStyle = pith;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Inner white pith base
  ctx.fillStyle = '#FBF7EC';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2);
  ctx.fill();

  // Translucent juicy wedge segments
  const gap = 0.065;
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2 + gap * 0.5;
    const a1 = ((i + 1) / segments) * Math.PI * 2 - gap * 0.5;
    const mid = (a0 + a1) * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(mid) * r * 0.09, cy + Math.sin(mid) * r * 0.09);
    ctx.arc(cx, cy, r * 0.82, a0, a1);
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.82);
    grad.addColorStop(0, fleshLight);
    grad.addColorStop(0.62, fleshDeep);
    grad.addColorStop(1, fleshLight);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Individual juice vesicles (droplets!) radiating outward
    for (let k = 0; k < 56; k++) {
      const ang = a0 + rand() * (a1 - a0);
      const dist = r * (0.14 + Math.pow(rand(), 0.72) * 0.66);
      const vx = cx + Math.cos(ang) * dist;
      const vy = cy + Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(ang);
      ctx.fillStyle = rand() > 0.45 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.06)';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.045, r * 0.014, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Fluffy cream center hub
  const hub = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.12);
  hub.addColorStop(0, '#FFFFFF');
  hub.addColorStop(0.7, '#FAF4E4');
  hub.addColorStop(1, 'rgba(250,244,228,0)');
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

export function createCutAppearance(type: FruitModelType, primaryColor: string): CutAppearance {
  const rand = seededRand(type.split('').reduce((a, c) => a + c.charCodeAt(0) * 31, 7));
  const SIZE = 512;

  switch (type) {
    case 'orange': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) =>
          drawRadialCitrus(ctx, s, cx, cy, r, '#EA7608', '#FFB340', '#ED6A05', 10, rand),
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#B8B8B8';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 10; i++) {
            const a0 = (i / 10) * Math.PI * 2 + 0.04;
            const a1 = ((i + 1) / 10) * Math.PI * 2 - 0.04;
            ctx.fillStyle = '#E8E8E8';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r * 0.82, a0, a1);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 2);
          ctx.fill();
        }
      );
      return { ...pair, juiceColor: '#FF981A', clearcoat: 0.9, roughness: 0.16, cutHint: '10 juicy segments' };
    }

    case 'lime': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) =>
          drawRadialCitrus(ctx, s, cx, cy, r, '#1D6B22', '#DCF48E', '#8FC93C', 9, rand),
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#B0B0B0';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 9; i++) {
            const a0 = (i / 9) * Math.PI * 2 + 0.045;
            const a1 = ((i + 1) / 9) * Math.PI * 2 - 0.045;
            ctx.fillStyle = '#EFEFEF';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r * 0.82, a0, a1);
            ctx.closePath();
            ctx.fill();
          }
        }
      );
      return { ...pair, juiceColor: '#C5EB6B', clearcoat: 0.92, roughness: 0.15, cutHint: 'Tart citrus wheel' };
    }

    case 'mosambi': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) =>
          drawRadialCitrus(ctx, s, cx, cy, r, '#A8BE3D', '#FFF5A6', '#DFC740', 10, rand),
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#B8B8B8';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 10; i++) {
            const a0 = (i / 10) * Math.PI * 2 + 0.04;
            const a1 = ((i + 1) / 10) * Math.PI * 2 - 0.04;
            ctx.fillStyle = '#EAEAEA';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r * 0.82, a0, a1);
            ctx.closePath();
            ctx.fill();
          }
        }
      );
      return { ...pair, juiceColor: '#F3DF6E', clearcoat: 0.88, roughness: 0.17, cutHint: 'Sweet-lime segments' };
    }

    case 'strawberry': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#C91C2B';
          ctx.fillRect(0, 0, s, s);
          // Juicy crimson outer ring
          const g = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r * 0.96);
          g.addColorStop(0, '#FFF6F4');
          g.addColorStop(0.24, '#FCE0E2');
          g.addColorStop(0.45, '#EC5D68');
          g.addColorStop(0.75, '#D22233');
          g.addColorStop(1, '#9E0E1D');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.04, 0, Math.PI * 2);
          ctx.fill();

          // White sunburst vascular veins radiating out
          ctx.save();
          ctx.translate(cx, cy);
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = 'rgba(255,244,242,0.52)';
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.quadraticCurveTo(r * 0.42, -16, r * 0.72, -3);
            ctx.quadraticCurveTo(r * 0.42, 12, 0, 6);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();

          // Tiny inner hollow pith cavity
          ctx.fillStyle = '#FFF9F8';
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 0.14, r * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#D0D0D0';
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
          g.addColorStop(0, '#5A5A5A');
          g.addColorStop(0.25, '#EFEFEF');
          g.addColorStop(1, '#BDBDBD');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      );
      return { ...pair, juiceColor: '#EB3B4A', clearcoat: 0.92, roughness: 0.12, cutHint: 'White sunburst core' };
    }

    case 'apple':
    case 'pear': {
      const isPear = type === 'pear';
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = isPear ? '#B79C55' : '#A91926';
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r * 0.96);
          g.addColorStop(0, '#F0E6BE');
          g.addColorStop(0.26, '#FAF6E6');
          g.addColorStop(0.88, '#F6F2E0');
          g.addColorStop(0.95, isPear ? '#CDB86C' : '#E26A6C');
          g.addColorStop(1, isPear ? '#9E853F' : '#8E141E');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.03, 0, Math.PI * 2);
          ctx.fill();

          // Subtle crisp cellular grain
          for (let i = 0; i < 420; i++) {
            const a = rand() * Math.PI * 2;
            const d = rand() * r * 0.88;
            ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(180,165,120,0.08)';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2 + rand() * 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // 5-point star carpel core + glossy dark brown pips
          ctx.save();
          ctx.translate(cx, cy);
          ctx.strokeStyle = 'rgba(154,132,82,0.42)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            ctx.lineTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25);
            const a2 = a + Math.PI / 5;
            ctx.lineTo(Math.cos(a2) * r * 0.1, Math.sin(a2) * r * 0.1);
          }
          ctx.closePath();
          ctx.stroke();

          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            ctx.save();
            ctx.rotate(a);
            ctx.translate(r * 0.13, 0);
            ctx.fillStyle = '#3B2012';
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 0.055, r * 0.032, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.ellipse(-r * 0.015, -r * 0.01, r * 0.02, r * 0.008, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#D8D8D8';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#606060';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      );
      return {
        ...pair,
        juiceColor: '#F3ECD4',
        clearcoat: 0.72,
        roughness: 0.24,
        cutHint: isPear ? 'Crisp pear core' : '5-point star core',
      };
    }

    case 'watermelon': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#1D4D23';
          ctx.fillRect(0, 0, s, s);
          // Rind layers
          ctx.fillStyle = '#E8F3E1';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F7C6C4';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2);
          ctx.fill();
          // Juicy red heart flesh
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.86);
          g.addColorStop(0, '#EA3A48');
          g.addColorStop(0.55, '#DC2838');
          g.addColorStop(1, '#F25A62');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
          ctx.fill();

          // Crystalline sugar flesh speckles
          for (let i = 0; i < 650; i++) {
            const a = rand() * Math.PI * 2;
            const d = rand() * r * 0.82;
            ctx.fillStyle = rand() > 0.5 ? 'rgba(255,215,215,0.2)' : 'rgba(130,8,20,0.16)';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.8 + rand() * 3.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // Teardrop glossy black seeds in 3 curved loops
          for (let ring = 0; ring < 2; ring++) {
            const count = ring === 0 ? 12 : 18;
            const dist = ring === 0 ? r * 0.34 : r * 0.6;
            for (let i = 0; i < count; i++) {
              const a = (i / count) * Math.PI * 2 + ring * 0.18 + (rand() - 0.5) * 0.12;
              const sx = cx + Math.cos(a) * dist;
              const sy = cy + Math.sin(a) * dist;
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(a);
              ctx.fillStyle = '#201310';
              ctx.beginPath();
              ctx.ellipse(0, 0, r * 0.036, r * 0.02, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.beginPath();
              ctx.ellipse(-r * 0.01, -r * 0.006, r * 0.012, r * 0.005, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#C8C8C8';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 650; i++) {
            const a = rand() * Math.PI * 2;
            const d = rand() * r * 0.85;
            ctx.fillStyle = rand() > 0.5 ? '#EEEEEE' : '#A0A0A0';
            ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, 4);
          }
        }
      );
      return { ...pair, juiceColor: '#E63242', clearcoat: 0.94, roughness: 0.14, cutHint: '92% water crisp flesh' };
    }

    case 'kiwi': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#735334';
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r * 0.96);
          g.addColorStop(0, '#F5F2C8');
          g.addColorStop(0.24, '#E8EEAA');
          g.addColorStop(0.35, '#86BE3A');
          g.addColorStop(0.88, '#66A32A');
          g.addColorStop(0.95, '#594225');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
          ctx.fill();

          // Cream starburst rays
          ctx.save();
          ctx.translate(cx, cy);
          for (let i = 0; i < 26; i++) {
            const a = (i / 26) * Math.PI * 2;
            ctx.rotate((1 / 26) * Math.PI * 2);
            ctx.strokeStyle = 'rgba(246,247,208,0.45)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(r * 0.12, 0);
            ctx.lineTo(r * 0.62, 0);
            ctx.stroke();
          }
          // Signature ring of tiny black kiwi seeds
          for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2 + (rand() - 0.5) * 0.06;
            const d = r * (0.31 + (rand() - 0.5) * 0.07);
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = '#181412';
            ctx.beginPath();
            ctx.ellipse(d, 0, r * 0.022, r * 0.011, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#D5D5D5';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }
      );
      return { ...pair, juiceColor: '#8BC943', clearcoat: 0.94, roughness: 0.12, cutHint: 'Emerald seed halo' };
    }

    case 'dragon_fruit': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#D42E72';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#FBF9FA';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.89, 0, Math.PI * 2);
          ctx.fill();
          const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.9);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.84, '#F5F2F4');
          g.addColorStop(1, '#E6D8DE');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.89, 0, Math.PI * 2);
          ctx.fill();

          // Crunchy black speckled seeds evenly distributed
          for (let i = 0; i < 230; i++) {
            const ang = i * 2.39996;
            const d = Math.sqrt(i / 230) * r * 0.82;
            const x = cx + Math.cos(ang) * d;
            const y = cy + Math.sin(ang) * d;
            ctx.fillStyle = '#181418';
            ctx.beginPath();
            ctx.ellipse(x, y, 3.6, 2.2, ang, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        (ctx, s) => {
          ctx.fillStyle = '#D6D6D6';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return { ...pair, juiceColor: '#EA5D96', clearcoat: 0.82, roughness: 0.2, cutHint: 'Crisp black-seed flesh' };
    }

    case 'avocado': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#293F1E';
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.22, cx, cy, r * 0.96);
          g.addColorStop(0, '#F5EC93');
          g.addColorStop(0.45, '#DFDF6A');
          g.addColorStop(0.82, '#8EB447');
          g.addColorStop(0.92, '#4F772A');
          g.addColorStop(1, '#26391A');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2);
          ctx.fill();
          // Seed socket shadow where 3D pit nests
          const pitG = ctx.createRadialGradient(cx, cy + r * 0.08, r * 0.1, cx, cy + r * 0.08, r * 0.36);
          pitG.addColorStop(0, 'rgba(92,54,28,0.45)');
          pitG.addColorStop(1, 'rgba(92,54,28,0)');
          ctx.fillStyle = pitG;
          ctx.beginPath();
          ctx.arc(cx, cy + r * 0.08, r * 0.36, 0, Math.PI * 2);
          ctx.fill();
        },
        (ctx, s) => {
          ctx.fillStyle = '#C8C8C8';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return {
        ...pair,
        juiceColor: '#C5D85D',
        has3DPit: true,
        pitColor: '#7B4624',
        pitSize: 0.31,
        pitOffsetY: -0.06,
        clearcoat: 0.42,
        roughness: 0.32,
        cutHint: 'Buttery flesh + 3D pit',
      };
    }

    case 'pomegranate': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#8F1926';
          ctx.fillRect(0, 0, s, s);
          // Cream pith chambers
          ctx.fillStyle = '#F7ECDA';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
          ctx.fill();

          // Ruby jewel arils packed tightly inside 5 chambers
          for (let i = 0; i < 240; i++) {
            const ang = rand() * Math.PI * 2;
            const d = Math.pow(rand(), 0.56) * r * 0.84;
            // Thin pith walls every 72deg
            const mod = ((ang + Math.PI * 4) % ((Math.PI * 2) / 5));
            if (mod < 0.09) continue;
            const x = cx + Math.cos(ang) * d;
            const y = cy + Math.sin(ang) * d;
            const ar = r * (0.048 + rand() * 0.032);
            const ag = ctx.createRadialGradient(x - ar * 0.28, y - ar * 0.28, 1, x, y, ar);
            ag.addColorStop(0, '#FF687A');
            ag.addColorStop(0.45, '#B61124');
            ag.addColorStop(1, '#680512');
            ctx.fillStyle = ag;
            ctx.beginPath();
            ctx.ellipse(x, y, ar * 1.1, ar * 0.88, rand() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
            // White seed center sparkle
            ctx.fillStyle = 'rgba(255,235,238,0.52)';
            ctx.beginPath();
            ctx.arc(x - ar * 0.25, y - ar * 0.25, ar * 0.22, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#909090';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 200; i++) {
            const a = rand() * Math.PI * 2;
            const d = Math.pow(rand(), 0.55) * r * 0.84;
            ctx.fillStyle = '#F5F5F5';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.055, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      );
      return { ...pair, juiceColor: '#B81328', clearcoat: 0.95, roughness: 0.1, cutHint: 'Ruby jewel arils' };
    }

    case 'papaya':
    case 'muskmelon': {
      const isPapaya = type === 'papaya';
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = isPapaya ? '#3F6E2A' : '#D1BA86';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = isPapaya ? '#FB8D24' : '#F6A856';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
          ctx.fill();
          const g = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 0.92);
          g.addColorStop(0, isPapaya ? '#F46A1A' : '#F9BD7A');
          g.addColorStop(0.85, isPapaya ? '#FB9832' : '#F19B4A');
          g.addColorStop(1, isPapaya ? '#E2CE5A' : '#D9C28D');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
          ctx.fill();

          // Hollow cavity
          ctx.fillStyle = isPapaya ? '#B84A14' : '#D67B2E';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
          ctx.fill();

          // Glossy seeds
          for (let i = 0; i < (isPapaya ? 64 : 42); i++) {
            const a = rand() * Math.PI * 2;
            const d = rand() * r * 0.28;
            const sx = cx + Math.cos(a) * d;
            const sy = cy + Math.sin(a) * d;
            ctx.fillStyle = isPapaya ? '#1D1816' : '#F2DEC0';
            ctx.beginPath();
            ctx.ellipse(sx, sy, isPapaya ? r * 0.036 : r * 0.048, isPapaya ? r * 0.032 : r * 0.024, a, 0, Math.PI * 2);
            ctx.fill();
            if (isPapaya) {
              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.beginPath();
              ctx.arc(sx - 3, sy - 3, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        },
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#DCDCDC';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#505050';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
      );
      return {
        ...pair,
        juiceColor: isPapaya ? '#F98324' : '#F6AC5B',
        clearcoat: 0.85,
        roughness: 0.16,
        cutHint: isPapaya ? 'Coral flesh & black seeds' : 'Sweet netted melon',
      };
    }

    case 'mango':
    case 'peach':
    case 'plum': {
      const fleshInner = type === 'mango' ? '#FFBD22' : type === 'peach' ? '#F8B968' : '#E08642';
      const fleshOuter = type === 'mango' ? '#FFE25C' : type === 'peach' ? '#FCDA88' : '#E83D58';
      const pitCol = type === 'mango' ? '#D6B06A' : '#854B2A';
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.96);
          g.addColorStop(0, fleshInner);
          g.addColorStop(0.75, fleshOuter);
          g.addColorStop(1, primaryColor);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.0, 0, Math.PI * 2);
          ctx.fill();
          // Soft fibrous lines
          ctx.save();
          ctx.translate(cx, cy);
          for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28);
            ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
            ctx.stroke();
          }
          ctx.restore();
        },
        (ctx, s) => {
          ctx.fillStyle = '#CFCFCF';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return {
        ...pair,
        juiceColor: fleshInner,
        has3DPit: true,
        pitColor: pitCol,
        pitSize: type === 'mango' ? 0.26 : 0.23,
        clearcoat: 0.92,
        roughness: 0.14,
        cutHint: 'Golden flesh + stone pit',
      };
    }

    case 'banana': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#EED446';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#FAF3D4';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
          ctx.fill();
          const g = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r * 0.88);
          g.addColorStop(0, '#E8DDA8');
          g.addColorStop(0.28, '#FCF7DD');
          g.addColorStop(1, '#F2E5A8');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
          ctx.fill();
          // Characteristic 3-lobe tiny seed specks
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
            ctx.strokeStyle = 'rgba(130,104,64,0.34)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * r * 0.4, cy + Math.sin(a) * r * 0.4);
            ctx.stroke();
            ctx.fillStyle = 'rgba(92,68,38,0.42)';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        (ctx, s) => {
          ctx.fillStyle = '#D4D4D4';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return { ...pair, juiceColor: '#F6E79B', clearcoat: 0.35, roughness: 0.42, cutHint: 'Creamy sliced coin' };
    }

    case 'pineapple': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#A86B1A';
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.92);
          g.addColorStop(0, '#FFF1A6');
          g.addColorStop(0.26, '#F7D856');
          g.addColorStop(0.92, '#E6B926');
          g.addColorStop(1, '#9E6114');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
          ctx.fill();
          // Radiating golden fibers
          ctx.save();
          ctx.translate(cx, cy);
          for (let i = 0; i < 60; i++) {
            const a = (i / 60) * Math.PI * 2;
            ctx.strokeStyle = i % 5 === 0 ? 'rgba(184,126,18,0.28)' : 'rgba(255,255,255,0.24)';
            ctx.lineWidth = i % 5 === 0 ? 3 : 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
            ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
            ctx.stroke();
          }
          ctx.restore();
        },
        (ctx, s) => {
          ctx.fillStyle = '#C8C8C8';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return { ...pair, juiceColor: '#F5CF3C', clearcoat: 0.88, roughness: 0.16, cutHint: 'Golden core ring' };
    }

    case 'coconut': {
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = '#4B7D2A';
          ctx.fillRect(0, 0, s, s);
          ctx.fillStyle = '#734B26';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
          ctx.fill();
          // Creamy white malai ring
          ctx.fillStyle = '#FAF9F4';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
          ctx.fill();
          // Cool translucent water interior
          const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 0.56);
          g.addColorStop(0, '#E6F4F2');
          g.addColorStop(0.7, '#C5DDD8');
          g.addColorStop(1, '#DCEBE7');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
          ctx.fill();
        },
        (ctx, s) => {
          ctx.fillStyle = '#DCDCDC';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return { ...pair, juiceColor: '#E8F4F2', clearcoat: 0.92, roughness: 0.14, cutHint: 'Malai & tender water' };
    }

    case 'fig':
    case 'guava':
    case 'jamun':
    case 'lychee':
    default: {
      const isFig = type === 'fig';
      const isGuava = type === 'guava';
      const isLychee = type === 'lychee';
      const innerA = isFig ? '#D63858' : isGuava ? '#F6A8A0' : isLychee ? '#FFFFFF' : '#F4ECE2';
      const innerB = isFig ? '#7E1A32' : isGuava ? '#E8737A' : isLychee ? '#F2ECE8' : primaryColor;
      const pair = createPair(
        SIZE,
        (ctx, s, cx, cy, r) => {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(0, 0, s, s);
          const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r * 0.96);
          g.addColorStop(0, innerA);
          g.addColorStop(0.78, innerB);
          g.addColorStop(0.95, '#F5EFE2');
          g.addColorStop(1, primaryColor);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 1.0, 0, Math.PI * 2);
          ctx.fill();
          // Tiny seeds
          const seedCount = isFig ? 160 : isGuava ? 38 : isLychee ? 0 : 12;
          for (let i = 0; i < seedCount; i++) {
            const a = rand() * Math.PI * 2;
            const d = Math.pow(rand(), 0.6) * r * (isFig ? 0.65 : 0.45);
            ctx.fillStyle = isFig ? '#F3CE76' : '#F7DF9C';
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, isFig ? 3.5 : 5, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        (ctx, s) => {
          ctx.fillStyle = '#CECECE';
          ctx.fillRect(0, 0, s, s);
        }
      );
      return {
        ...pair,
        juiceColor: innerB,
        has3DPit: isLychee,
        pitColor: '#4A2416',
        pitSize: 0.28,
        clearcoat: 0.85,
        roughness: 0.18,
        cutHint: isLychee ? 'Translucent flesh + pit' : 'Fresh sliced interior',
      };
    }
  }
}
