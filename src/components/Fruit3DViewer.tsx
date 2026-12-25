import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw, Scissors, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import type { FruitModelConfig } from '../types';
import {
  buildCuttableRig,
  createStudioEnvironment,
  GLB_MODEL_MAP,
  loadGLBFruit,
  type CutAxis,
  type CuttableRig,
} from './fruit3dEngine';

interface Fruit3DViewerProps {
  config: FruitModelConfig;
  bgColor: string;
  bgColorSecondary?: string;
  isDarkBg?: boolean;
  compact?: boolean;
  allowCut?: boolean;
  className?: string;
}

// Helper: deterministic pseudo-random for consistent natural bump maps
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  isColor = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createLeafGeometry(length = 0.55, width = 0.22, arch = 0.14): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.9, length * 0.28, width * 0.72, length * 0.78, 0, length);
  shape.bezierCurveTo(-width * 0.72, length * 0.78, -width * 0.9, length * 0.28, 0, 0);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 16,
  });
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / length));
    const curveZ = Math.sin(t * Math.PI) * arch - t * t * arch * 0.5;
    const vFold = Math.abs(x) * 0.22;
    pos.setZ(i, z + curveZ + vFold);
  }
  geom.computeVertexNormals();
  return geom;
}

function createStem(radiusTop: number, radiusBottom: number, height: number, curve = 0.18, color = '#5A4125') {
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(curve * 0.35, height * 0.5, curve * 0.15),
    new THREE.Vector3(curve, height, curve * 0.28),
  ]);
  const geom = new THREE.TubeGeometry(path, 14, (radiusTop + radiusBottom) / 2, 10, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02 });
  return new THREE.Mesh(geom, mat);
}

function createContactShadow(): THREE.Mesh {
  const tex = makeCanvasTexture(
    256,
    (ctx, s) => {
      const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.48);
      grad.addColorStop(0, 'rgba(0,0,0,0.34)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0.14)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
    },
    false
  );
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 2.7),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -1.25;
  return plane;
}

function buildFruitModel(config: FruitModelConfig): THREE.Group {
  const group = new THREE.Group();
  const primary = config.primaryColor;
  const secondary = config.secondaryColor ?? '#888888';
  const accent = config.accentColor ?? '#D6384C';
  const leafColor = config.leafColor ?? '#2E6A2D';
  const rand = seededRandom(config.type.split('').reduce((a, c) => a + c.charCodeAt(0) * 17, 13));

  const leafMat = new THREE.MeshStandardMaterial({
    color: leafColor,
    roughness: 0.45,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  switch (config.type) {
    case 'strawberry': {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const y = -0.92 + t * 1.72;
        let r = 0;
        if (t < 0.1) {
          r = Math.pow(t / 0.1, 0.55) * 0.24;
        } else if (t < 0.72) {
          r = 0.24 + Math.sin(((t - 0.1) / 0.62) * Math.PI * 0.62) * 0.56;
        } else {
          const u = (t - 0.72) / 0.28;
          r = Math.cos(u * Math.PI * 0.5) * 0.78;
        }
        pts.push(new THREE.Vector2(Math.max(0.002, r), y));
      }
      const bodyGeo = new THREE.LatheGeometry(pts, 48);
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        const grad = ctx.createLinearGradient(0, 0, 0, s);
        grad.addColorStop(0, '#E82936');
        grad.addColorStop(0.65, '#C81E2B');
        grad.addColorStop(1, '#9E1220');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, s, s);

        const rows = 20;
        const cols = 22;
        for (let row = 1; row < rows; row++) {
          const y = (row / rows) * s;
          const offset = (row % 2) * (s / cols / 2);
          for (let col = 0; col < cols; col++) {
            const x = ((col / cols) * s + offset) % s;
            // Dimple
            const dg = ctx.createRadialGradient(x, y, 0.5, x, y, 7);
            dg.addColorStop(0, 'rgba(90,5,10,0.48)');
            dg.addColorStop(1, 'rgba(90,5,10,0)');
            ctx.fillStyle = dg;
            ctx.beginPath();
            ctx.arc(x, y, 7, 0, Math.PI * 2);
            ctx.fill();
            // Golden achene seed
            ctx.fillStyle = '#F2C14E';
            ctx.beginPath();
            ctx.ellipse(x, y, 2.2, 3.6, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      const bumpTex = makeCanvasTexture(
        512,
        (ctx, s) => {
          ctx.fillStyle = '#CCCCCC';
          ctx.fillRect(0, 0, s, s);
          const rows = 20;
          const cols = 22;
          for (let row = 1; row < rows; row++) {
            const y = (row / rows) * s;
            const offset = (row % 2) * (s / cols / 2);
            for (let col = 0; col < cols; col++) {
              const x = ((col / cols) * s + offset) % s;
              const dg = ctx.createRadialGradient(x, y, 1, x, y, 8);
              dg.addColorStop(0, '#333333');
              dg.addColorStop(1, '#CCCCCC');
              ctx.fillStyle = dg;
              ctx.beginPath();
              ctx.arc(x, y, 8, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.ellipse(x, y, 2, 3.3, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        },
        false
      );
      const bodyMat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        bumpMap: bumpTex,
        bumpScale: 0.055,
        roughness: 0.24,
        metalness: 0.0,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = -0.05;
      group.add(body);

      // Calyx leafy crown
      const calyxGroup = new THREE.Group();
      calyxGroup.position.y = 0.72;
      const sepalGeo = createLeafGeometry(0.56, 0.2, 0.14);
      for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2 + rand() * 0.15;
        const sepal = new THREE.Mesh(sepalGeo, leafMat);
        sepal.rotation.y = angle;
        sepal.rotation.x = Math.PI * 0.56 + (i % 2 === 0 ? -0.18 : 0.06);
        sepal.scale.setScalar(i % 2 === 0 ? 1.05 : 0.85);
        calyxGroup.add(sepal);
      }
      const stem = createStem(0.045, 0.06, 0.36, 0.12, '#3C6929');
      stem.position.y = 0.02;
      calyxGroup.add(stem);
      group.add(calyxGroup);
      group.rotation.z = -0.12;
      break;
    }

    case 'pineapple': {
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        ctx.fillStyle = '#B87620';
        ctx.fillRect(0, 0, s, s);
        const cells = 12;
        const step = s / cells;
        for (let y = -1; y <= cells + 1; y++) {
          for (let x = -1; x <= cells + 1; x++) {
            const cx = x * step + (y % 2 === 0 ? 0 : step / 2);
            const cy = y * step * 0.82;
            const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, step * 0.56);
            g.addColorStop(0, '#E8BA4A');
            g.addColorStop(0.55, '#C47D22');
            g.addColorStop(0.95, '#6B4214');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(cx, cy - step * 0.5);
            ctx.lineTo(cx + step * 0.55, cy);
            ctx.lineTo(cx, cy + step * 0.5);
            ctx.lineTo(cx - step * 0.55, cy);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#56320F';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#735822';
            ctx.beginPath();
            ctx.arc(cx, cy, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      const bumpTex = makeCanvasTexture(
        512,
        (ctx, s) => {
          ctx.fillStyle = '#303030';
          ctx.fillRect(0, 0, s, s);
          const cells = 12;
          const step = s / cells;
          for (let y = -1; y <= cells + 1; y++) {
            for (let x = -1; x <= cells + 1; x++) {
              const cx = x * step + (y % 2 === 0 ? 0 : step / 2);
              const cy = y * step * 0.82;
              const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, step * 0.52);
              g.addColorStop(0, '#FFFFFF');
              g.addColorStop(0.7, '#999999');
              g.addColorStop(1, '#202020');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.moveTo(cx, cy - step * 0.5);
              ctx.lineTo(cx + step * 0.55, cy);
              ctx.lineTo(cx, cy + step * 0.5);
              ctx.lineTo(cx - step * 0.55, cy);
              ctx.closePath();
              ctx.fill();
            }
          }
        },
        false
      );
      const bodyGeo = new THREE.SphereGeometry(0.64, 48, 36);
      bodyGeo.scale(1.0, 1.32, 1.0);
      const bodyMat = new THREE.MeshStandardMaterial({
        map: colorTex,
        bumpMap: bumpTex,
        bumpScale: 0.09,
        roughness: 0.62,
        metalness: 0.05,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = -0.35;
      group.add(body);

      // Spiky crown rosette
      const crown = new THREE.Group();
      crown.position.y = 0.42;
      const bladeGeo = createLeafGeometry(0.95, 0.14, 0.22);
      const rings = [
        { count: 12, tilt: 0.92, len: 0.72, y: 0 },
        { count: 10, tilt: 0.62, len: 0.98, y: 0.08 },
        { count: 8, tilt: 0.36, len: 1.12, y: 0.16 },
        { count: 5, tilt: 0.14, len: 1.0, y: 0.22 },
      ];
      rings.forEach((ring, rIdx) => {
        for (let i = 0; i < ring.count; i++) {
          const angle = (i / ring.count) * Math.PI * 2 + rIdx * 0.4;
          const m = new THREE.Mesh(
            bladeGeo,
            new THREE.MeshStandardMaterial({
              color: rIdx >= 2 ? '#3C7A3D' : '#26592B',
              roughness: 0.48,
              side: THREE.DoubleSide,
            })
          );
          m.position.y = ring.y;
          m.rotation.y = angle;
          m.rotation.x = ring.tilt;
          m.scale.set(1, ring.len, 1);
          crown.add(m);
        }
      });
      group.add(crown);
      group.rotation.z = -0.18;
      group.scale.setScalar(0.92);
      break;
    }

    case 'banana': {
      const tex = makeCanvasTexture(256, (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, s, 0);
        g.addColorStop(0, '#6F801F');
        g.addColorStop(0.14, '#E2B40F');
        g.addColorStop(0.5, '#F5CB1B');
        g.addColorStop(0.86, '#D9A10A');
        g.addColorStop(1, '#7A5610');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = 'rgba(82,54,14,0.34)';
          ctx.beginPath();
          ctx.ellipse(rand() * s, rand() * s, 1.5 + rand() * 3.5, 1 + rand() * 2, rand() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const bananaMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.48,
        metalness: 0.04,
      });
      const tipMat = new THREE.MeshStandardMaterial({ color: '#453118', roughness: 0.9 });

      const bunch = new THREE.Group();
      const count = 4;
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.24;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(spread * 0.4, 0.85, Math.abs(spread) * -0.15),
          new THREE.Vector3(spread * 0.9, 0.25, 0.22),
          new THREE.Vector3(spread * 1.18, -0.35, 0.28),
          new THREE.Vector3(spread * 0.95, -0.82, -0.05),
          new THREE.Vector3(spread * 0.65, -0.96, -0.32),
        ]);
        const bGeo = new THREE.TubeGeometry(curve, 32, 0.145, 7, false);
        const pos = bGeo.attributes.position;
        for (let k = 0; k < pos.count; k++) {
          const v = new THREE.Vector3(pos.getX(k), pos.getY(k), pos.getZ(k));
          // subtle taper at ends
          const distTop = Math.hypot(v.y - 0.85, v.x - spread * 0.4);
          const distBot = Math.hypot(v.y + 0.96, v.z + 0.32);
          if (distTop < 0.28 || distBot < 0.26) {
            const p = distTop < 0.28 ? curve.getPoint(0.05) : curve.getPoint(0.95);
            v.lerp(p, 0.48);
            pos.setXYZ(k, v.x, v.y, v.z);
          }
        }
        bGeo.computeVertexNormals();
        const mesh = new THREE.Mesh(bGeo, bananaMat);
        bunch.add(mesh);

        // Dark blossom tip
        const endPt = curve.getPoint(1);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), tipMat);
        tip.position.copy(endPt);
        bunch.add(tip);
      }

      // Joined green-brown stem crown
      const crownGeo = new THREE.CylinderGeometry(0.11, 0.26, 0.28, 12);
      const crown = new THREE.Mesh(crownGeo, new THREE.MeshStandardMaterial({ color: '#786228', roughness: 0.85 }));
      crown.position.set(0, 0.95, -0.02);
      crown.rotation.x = 0.22;
      bunch.add(crown);

      bunch.rotation.y = 0.35;
      bunch.rotation.z = -0.15;
      bunch.position.y = 0.08;
      group.add(bunch);
      break;
    }

    case 'orange':
    case 'lime':
    case 'mosambi': {
      const isLime = config.type === 'lime';
      const isMosambi = config.type === 'mosambi';
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        ctx.fillStyle = primary;
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 4200; i++) {
          const x = rand() * s;
          const y = rand() * s;
          ctx.fillStyle =
            rand() > 0.5
              ? isLime
                ? 'rgba(10,55,14,0.22)'
                : isMosambi
                ? 'rgba(110,120,25,0.2)'
                : 'rgba(180,68,0,0.22)'
              : 'rgba(255,245,200,0.12)';
          ctx.beginPath();
          ctx.arc(x, y, 1 + rand() * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const bumpTex = makeCanvasTexture(
        512,
        (ctx, s) => {
          ctx.fillStyle = '#B8B8B8';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 5000; i++) {
            const x = rand() * s;
            const y = rand() * s;
            ctx.fillStyle = rand() > 0.3 ? '#666666' : '#E0E0E0';
            ctx.beginPath();
            ctx.arc(x, y, 1.3 + rand() * 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        false
      );
      const geo = new THREE.SphereGeometry(isLime ? 0.78 : 0.88, 64, 48);
      geo.scale(1.0, isLime ? 1.12 : 0.96, 1.0);
      const mat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        bumpMap: bumpTex,
        bumpScale: isLime ? 0.03 : 0.04,
        roughness: isLime ? 0.32 : 0.42,
        clearcoat: isLime ? 0.55 : 0.25,
        clearcoatRoughness: 0.3,
      });
      group.add(new THREE.Mesh(geo, mat));

      // Calyx button & leaf
      const calyx = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.1, 0.06, 8),
        new THREE.MeshStandardMaterial({ color: '#4E6327', roughness: 0.8 })
      );
      calyx.position.y = isLime ? 0.87 : 0.84;
      group.add(calyx);

      if (isLime) {
        const stem = createStem(0.035, 0.04, 0.38, 0.12, '#3D5224');
        stem.position.y = 0.88;
        group.add(stem);
        const leaf1 = new THREE.Mesh(createLeafGeometry(0.76, 0.3, 0.18), leafMat);
        leaf1.position.set(0.03, 0.98, 0);
        leaf1.rotation.z = -1.1;
        leaf1.rotation.y = 0.4;
        group.add(leaf1);
        const leaf2 = new THREE.Mesh(createLeafGeometry(0.62, 0.26, 0.15), leafMat);
        leaf2.position.set(-0.02, 0.94, 0);
        leaf2.rotation.z = 1.15;
        leaf2.rotation.y = -0.3;
        group.add(leaf2);
      } else {
        const leaf1 = new THREE.Mesh(createLeafGeometry(0.62, 0.24, 0.16), leafMat);
        leaf1.position.set(0.04, 0.86, 0);
        leaf1.rotation.z = -1.05;
        leaf1.rotation.y = 0.55;
        group.add(leaf1);
      }
      break;
    }

    case 'mango': {
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, secondary);
        g.addColorStop(0.38, primary);
        g.addColorStop(0.85, '#F5B82E');
        g.addColorStop(1, '#E09115');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 650; i++) {
          ctx.fillStyle = 'rgba(255,245,200,0.14)';
          ctx.beginPath();
          ctx.arc(rand() * s, rand() * s, 1 + rand() * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const geo = new THREE.SphereGeometry(0.76, 56, 42);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        y *= 1.24;
        x *= 0.92;
        z *= 0.78;
        // Classic mango curve (kidney taper)
        const t = (y + 0.95) / 1.9;
        x += Math.sin(t * Math.PI) * 0.16 - (1 - t) * 0.16;
        if (y < 0) {
          const factor = 1 + y * 0.22;
          x *= Math.max(0.45, factor);
          z *= Math.max(0.45, factor);
        }
        pos.setXYZ(i, x, y, z);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        roughness: 0.34,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28,
      });
      group.add(new THREE.Mesh(geo, mat));
      const stem = createStem(0.032, 0.04, 0.32, 0.12, '#4A3A1E');
      stem.position.set(-0.02, 0.9, 0);
      group.add(stem);
      const leaf = new THREE.Mesh(createLeafGeometry(0.84, 0.22, 0.18), leafMat);
      leaf.position.set(0.02, 0.92, 0);
      leaf.rotation.z = -1.2;
      leaf.rotation.y = 0.25;
      group.add(leaf);
      group.rotation.z = -0.22;
      break;
    }

    case 'apple':
    case 'plum':
    case 'peach': {
      const isPeach = config.type === 'peach';
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI;
        let r = Math.sin(a) * 0.85;
        let y = -Math.cos(a) * 0.78;
        if (i > 25) y -= Math.pow((i - 25) / 7, 2) * 0.22;
        if (i < 6) y += Math.pow((6 - i) / 6, 2) * 0.14;
        if (config.type === 'apple' && i < 16) r *= 0.88 + (i / 16) * 0.12;
        pts.push(new THREE.Vector2(Math.max(0.002, r), y));
      }
      const geo = new THREE.LatheGeometry(pts, 56);
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, primary);
        g.addColorStop(0.65, primary);
        g.addColorStop(1, secondary);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        if (config.type === 'apple') {
          for (let i = 0; i < 45; i++) {
            ctx.fillStyle = 'rgba(255,220,160,0.09)';
            ctx.fillRect(rand() * s, 0, 3 + rand() * 8, s);
          }
        }
        for (let i = 0; i < 700; i++) {
          ctx.fillStyle = isPeach ? 'rgba(255,255,255,0.08)' : 'rgba(255,240,210,0.14)';
          ctx.beginPath();
          ctx.arc(rand() * s, rand() * s, 1 + rand() * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const mat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        roughness: isPeach ? 0.82 : 0.28,
        clearcoat: isPeach ? 0.05 : 0.45,
        clearcoatRoughness: 0.25,
      });
      group.add(new THREE.Mesh(geo, mat));
      const stem = createStem(0.032, 0.038, 0.36, 0.14, '#4F3520');
      stem.position.y = 0.62;
      group.add(stem);
      const leaf = new THREE.Mesh(createLeafGeometry(0.58, 0.24, 0.14), leafMat);
      leaf.position.set(0.02, 0.72, 0);
      leaf.rotation.z = -1.05;
      leaf.rotation.y = 0.4;
      group.add(leaf);
      break;
    }

    case 'pear':
    case 'fig': {
      const isFig = config.type === 'fig';
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const y = -0.88 + t * 1.76;
        const bell = Math.sin(t * Math.PI);
        const bulge = Math.pow(1 - t, 1.35) * 0.58 + 0.32;
        const r = Math.max(0.002, bell * bulge * (isFig ? 1.05 : 1.0));
        pts.push(new THREE.Vector2(r, y));
      }
      const geo = new THREE.LatheGeometry(pts, 48);
      const colorTex = makeCanvasTexture(256, (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0, primary);
        g.addColorStop(1, secondary);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 400; i++) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.arc(rand() * s, rand() * s, 1 + rand() * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const mat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        roughness: isFig ? 0.6 : 0.38,
        clearcoat: isFig ? 0.1 : 0.25,
      });
      group.add(new THREE.Mesh(geo, mat));
      const stem = createStem(0.032, 0.04, 0.32, 0.14, '#4F3520');
      stem.position.y = 0.85;
      group.add(stem);
      const leaf = new THREE.Mesh(createLeafGeometry(0.5, 0.24, 0.12), leafMat);
      leaf.position.set(0.02, 0.9, 0);
      leaf.rotation.z = -1.1;
      group.add(leaf);
      break;
    }

    case 'pomegranate': {
      const geo = new THREE.SphereGeometry(0.86, 48, 36);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const angle = Math.atan2(z, x);
        const facet = 1 + Math.cos(angle * 6) * 0.035;
        pos.setXYZ(i, x * facet, y * 0.92, z * facet);
      }
      geo.computeVertexNormals();
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 40, s / 2, s / 2, s * 0.65);
        g.addColorStop(0, primary);
        g.addColorStop(1, secondary);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        for (let i = 0; i < 800; i++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(120,25,18,0.16)' : 'rgba(220,160,110,0.12)';
          ctx.beginPath();
          ctx.arc(rand() * s, rand() * s, 2 + rand() * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const mat = new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.48, metalness: 0.04 });
      group.add(new THREE.Mesh(geo, mat));

      // Raised sculpted crown calyx
      const crownMat = new THREE.MeshStandardMaterial({ color: '#7D1924', roughness: 0.68 });
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 6), crownMat);
      crownBase.position.y = 0.82;
      group.add(crownBase);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const point = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 4), crownMat);
        point.position.set(Math.cos(a) * 0.16, 0.98, Math.sin(a) * 0.16);
        point.rotation.z = -Math.cos(a) * 0.28;
        point.rotation.x = Math.sin(a) * 0.28;
        group.add(point);
      }
      break;
    }

    case 'watermelon': {
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        ctx.fillStyle = primary;
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 22;
        for (let i = 0; i < 10; i++) {
          const xBase = (i / 10) * s;
          ctx.beginPath();
          for (let y = 0; y <= s; y += 16) {
            const x = xBase + Math.sin(y * 0.055 + i) * 9;
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(170,220,120,0.28)';
        ctx.lineWidth = 6;
        for (let i = 0; i < 10; i++) {
          const xBase = (i / 10) * s + 22;
          ctx.beginPath();
          for (let y = 0; y <= s; y += 20) {
            const x = xBase + Math.sin(y * 0.05 + i) * 7;
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      });
      const geo = new THREE.SphereGeometry(0.88, 56, 42);
      geo.scale(1.18, 0.95, 0.95);
      const mat = new THREE.MeshPhysicalMaterial({ map: colorTex, roughness: 0.34, clearcoat: 0.32 });
      group.add(new THREE.Mesh(geo, mat));
      const stem = createStem(0.035, 0.045, 0.25, 0.22, '#3D4F22');
      stem.position.set(1.02, 0, 0);
      stem.rotation.z = -Math.PI / 2;
      group.add(stem);
      break;
    }

    case 'muskmelon': {
      const colorTex = makeCanvasTexture(512, (ctx, s) => {
        ctx.fillStyle = primary;
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#EAD8B0';
        ctx.lineWidth = 3;
        for (let i = 0; i < 120; i++) {
          const x = rand() * s;
          const y = rand() * s;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (rand() - 0.5) * 90, y + (rand() - 0.5) * 90);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(130,98,55,0.4)';
        ctx.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          const x = (i / 8) * s;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, s);
          ctx.stroke();
        }
      });
      const bumpTex = makeCanvasTexture(
        512,
        (ctx, s) => {
          ctx.fillStyle = '#555555';
          ctx.fillRect(0, 0, s, s);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 4;
          for (let i = 0; i < 120; i++) {
            const x = rand() * s;
            const y = rand() * s;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (rand() - 0.5) * 90, y + (rand() - 0.5) * 90);
            ctx.stroke();
          }
        },
        false
      );
      const geo = new THREE.SphereGeometry(0.86, 56, 40);
      geo.scale(1.04, 0.94, 1.04);
      const mat = new THREE.MeshStandardMaterial({ map: colorTex, bumpMap: bumpTex, bumpScale: 0.05, roughness: 0.78 });
      group.add(new THREE.Mesh(geo, mat));
      break;
    }

    case 'grapes':
    case 'jamun': {
      const isJamun = config.type === 'jamun';
      const grapeMat = new THREE.MeshPhysicalMaterial({
        color: primary,
        roughness: isJamun ? 0.22 : 0.26,
        clearcoat: 0.72,
        clearcoatRoughness: 0.18,
        transmission: isJamun ? 0.0 : 0.16,
        thickness: 0.5,
      });
      const cluster = new THREE.Group();
      const sphereGeo = new THREE.SphereGeometry(isJamun ? 0.22 : 0.19, 24, 18);
      if (isJamun) sphereGeo.scale(0.88, 1.24, 0.88);
      const layers = isJamun
        ? [
            { y: 0.35, r: 0.26, n: 4 },
            { y: -0.05, r: 0.34, n: 5 },
            { y: -0.45, r: 0.2, n: 3 },
          ]
        : [
            { y: 0.56, r: 0.36, n: 7 },
            { y: 0.28, r: 0.42, n: 8 },
            { y: 0.0, r: 0.36, n: 7 },
            { y: -0.28, r: 0.26, n: 5 },
            { y: -0.54, r: 0.14, n: 3 },
            { y: -0.78, r: 0.02, n: 1 },
          ];
      layers.forEach((layer, lIdx) => {
        for (let i = 0; i < layer.n; i++) {
          const a = (i / layer.n) * Math.PI * 2 + lIdx * 0.45;
          const b = new THREE.Mesh(sphereGeo, grapeMat);
          b.position.set(
            Math.cos(a) * layer.r + (rand() - 0.5) * 0.05,
            layer.y + (rand() - 0.5) * 0.04,
            Math.sin(a) * layer.r + (rand() - 0.5) * 0.05
          );
          if (isJamun) {
            b.rotation.set(rand() * 0.6, rand() * 3, rand() * 0.6);
          }
          cluster.add(b);
        }
      });
      const stem = createStem(0.035, 0.045, 0.52, 0.18, '#4E3B22');
      stem.position.y = 0.68;
      cluster.add(stem);
      const leaf = new THREE.Mesh(createLeafGeometry(0.68, 0.42, 0.16), leafMat);
      leaf.position.set(0.05, 0.92, 0);
      leaf.rotation.z = -1.0;
      cluster.add(leaf);
      group.add(cluster);
      break;
    }

    case 'dragon_fruit': {
      const geo = new THREE.SphereGeometry(0.76, 48, 36);
      geo.scale(0.95, 1.24, 0.95);
      const mat = new THREE.MeshPhysicalMaterial({ color: primary, roughness: 0.42, clearcoat: 0.28 });
      group.add(new THREE.Mesh(geo, mat));
      const finMat = new THREE.MeshStandardMaterial({ color: primary, roughness: 0.45, side: THREE.DoubleSide });
      const tipMat = new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.45, side: THREE.DoubleSide });
      const finGeo = createLeafGeometry(0.58, 0.16, 0.34);
      for (let row = 0; row < 4; row++) {
        const y = -0.5 + row * 0.36;
        const ringR = Math.sin(((row + 1) / 5) * Math.PI) * 0.72;
        const count = row === 3 ? 4 : 6;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + row * 0.55;
          const fin = new THREE.Mesh(finGeo, i % 2 === 0 ? finMat : tipMat);
          fin.position.set(Math.cos(a) * ringR, y, Math.sin(a) * ringR);
          fin.rotation.y = -a + Math.PI / 2;
          fin.rotation.x = -0.25;
          group.add(fin);
        }
      }
      group.rotation.z = -0.14;
      break;
    }

    case 'custard_apple': {
      const base = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 32, 24),
        new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.7 })
      );
      group.add(base);
      const bumpGeo = new THREE.SphereGeometry(0.24, 14, 12);
      const bumpMat = new THREE.MeshStandardMaterial({ color: primary, roughness: 0.62 });
      const rings = [
        { y: 0.55, r: 0.35, n: 6 },
        { y: 0.28, r: 0.58, n: 10 },
        { y: 0.0, r: 0.66, n: 12 },
        { y: -0.28, r: 0.56, n: 10 },
        { y: -0.54, r: 0.32, n: 6 },
      ];
      rings.forEach((ring, ri) => {
        for (let i = 0; i < ring.n; i++) {
          const a = (i / ring.n) * Math.PI * 2 + ri * 0.35;
          const b = new THREE.Mesh(bumpGeo, bumpMat);
          b.position.set(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
          b.scale.set(1.0, 0.9, 0.72);
          b.lookAt(0, ring.y, 0);
          group.add(b);
        }
      });
      const stem = createStem(0.04, 0.05, 0.28, 0.1, '#5B4526');
      stem.position.y = 0.72;
      group.add(stem);
      break;
    }

    case 'jackfruit': {
      const bumpTex = makeCanvasTexture(
        512,
        (ctx, s) => {
          ctx.fillStyle = '#404040';
          ctx.fillRect(0, 0, s, s);
          for (let y = 0; y < s; y += 18) {
            for (let x = 0; x < s; x += 18) {
              const g = ctx.createRadialGradient(x + 9, y + 9, 1, x + 9, y + 9, 9);
              g.addColorStop(0, '#FFFFFF');
              g.addColorStop(1, '#333333');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(x + 9, y + 9, 9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        },
        false
      );
      const geo = new THREE.SphereGeometry(0.76, 48, 36);
      geo.scale(0.92, 1.38, 0.92);
      const mat = new THREE.MeshStandardMaterial({
        color: primary,
        bumpMap: bumpTex,
        bumpScale: 0.12,
        roughness: 0.72,
      });
      group.add(new THREE.Mesh(geo, mat));
      const stem = createStem(0.08, 0.1, 0.28, 0.08, '#4F3C20');
      stem.position.y = 1.02;
      group.add(stem);
      break;
    }

    case 'coconut': {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const y = -0.82 + t * 1.62;
        const r = Math.sin(t * Math.PI) * 0.85 * (1 - t * 0.15);
        pts.push(new THREE.Vector2(Math.max(0.002, r), y));
      }
      const geo = new THREE.LatheGeometry(pts, 40);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const a = Math.atan2(z, x);
        const tri = 1 + Math.cos(a * 3) * 0.06;
        pos.setXYZ(i, x * tri, y, z * tri);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: primary, roughness: 0.56 });
      group.add(new THREE.Mesh(geo, mat));
      // Trimmed cream top cap
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 0.34, 16),
        new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.75 })
      );
      cap.position.y = 0.74;
      group.add(cap);
      break;
    }

    case 'avocado': {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32;
        const y = -0.88 + t * 1.76;
        const r = Math.sin(t * Math.PI) * (0.45 + Math.pow(1 - t, 1.35) * 0.55);
        pts.push(new THREE.Vector2(Math.max(0.002, r), y));
      }
      const geo = new THREE.LatheGeometry(pts, 48);
      const bumpTex = makeCanvasTexture(
        256,
        (ctx, s) => {
          ctx.fillStyle = '#888888';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 3000; i++) {
            ctx.fillStyle = rand() > 0.5 ? '#CCCCCC' : '#444444';
            ctx.beginPath();
            ctx.arc(rand() * s, rand() * s, 1.5 + rand() * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        false
      );
      const mat = new THREE.MeshStandardMaterial({
        color: primary,
        bumpMap: bumpTex,
        bumpScale: 0.045,
        roughness: 0.65,
      });
      group.add(new THREE.Mesh(geo, mat));
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.075, 0.1, 8),
        new THREE.MeshStandardMaterial({ color: '#614A2A', roughness: 0.9 })
      );
      stem.position.y = 0.87;
      group.add(stem);
      break;
    }

    default: {
      // Covers papayas, guavas, chikoos, lychees, kiwis with authentic shapes & bump maps
      const isElongated = config.type === 'papaya' || config.type === 'kiwi';
      const isFuzzy = config.type === 'kiwi' || config.type === 'chikoo';
      const isBumpy = config.type === 'lychee';
      const geo = new THREE.SphereGeometry(0.82, 48, 36);
      if (config.type === 'papaya') geo.scale(0.82, 1.32, 0.82);
      if (config.type === 'kiwi') geo.scale(0.86, 1.12, 0.86);
      if (config.type === 'chikoo') geo.scale(0.92, 1.05, 0.92);
      if (config.type === 'lychee') geo.scale(0.96, 1.0, 0.96);

      const bumpTex = makeCanvasTexture(
        256,
        (ctx, s) => {
          ctx.fillStyle = '#808080';
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < (isBumpy ? 1800 : 3500); i++) {
            ctx.fillStyle = rand() > 0.5 ? '#EEEEEE' : '#404040';
            ctx.beginPath();
            ctx.arc(rand() * s, rand() * s, isBumpy ? 3 + rand() * 3 : 1 + rand() * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        },
        false
      );
      const colorTex = makeCanvasTexture(256, (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, primary);
        g.addColorStop(1, secondary);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      });
      const mat = new THREE.MeshPhysicalMaterial({
        map: colorTex,
        bumpMap: isFuzzy || isBumpy ? bumpTex : undefined,
        bumpScale: isBumpy ? 0.06 : 0.03,
        roughness: isFuzzy ? 0.88 : isElongated ? 0.42 : 0.36,
        clearcoat: isFuzzy ? 0 : 0.25,
      });
      group.add(new THREE.Mesh(geo, mat));

      if (config.type === 'guava' || config.type === 'lychee') {
        const stem = createStem(0.03, 0.04, 0.28, 0.12, '#4E3B22');
        stem.position.y = 0.8;
        group.add(stem);
        const leaf = new THREE.Mesh(createLeafGeometry(0.55, 0.22, 0.14), leafMat);
        leaf.position.set(0.02, 0.86, 0);
        leaf.rotation.z = -1.1;
        group.add(leaf);
      }
      break;
    }
  }

  group.scale.multiplyScalar(config.scale ?? 1.0);
  // Subtle accent reference to avoid unused var lint
  void accent;
  return group;
}

export function Fruit3DViewer({
  config,
  bgColor,
  bgColorSecondary,
  isDarkBg = false,
  compact = false,
  allowCut,
  className = '',
}: Fruit3DViewerProps) {
  const canCut = allowCut ?? !compact;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slashCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [isRealScan, setIsRealScan] = useState(false);
  const [cutAxis, setCutAxis] = useState<CutAxis>('vertical');
  const [swipeMode, setSwipeMode] = useState(false);
  const [openAmount, setOpenAmount] = useState(0); // 0 = whole, 1 = wide open
  const [cutHint, setCutHint] = useState('');

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef(true);
  const rigRef = useRef<CuttableRig | null>(null);
  const targetOpenRef = useRef(0);
  const currentOpenRef = useRef(0);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate && !swipeMode;
    }
  }, [autoRotate, swipeMode]);

  useEffect(() => {
    targetOpenRef.current = openAmount;
  }, [openAmount]);

  // Reset cut state cleanly whenever the fruit changes
  useEffect(() => {
    setOpenAmount(0);
    setSwipeMode(false);
    setCutAxis('vertical');
    targetOpenRef.current = 0;
    currentOpenRef.current = 0;
    setIsRealScan(Boolean(GLB_MODEL_MAP[config.type]));
  }, [config.type]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.localClippingEnabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.55, 0.42, 4.75);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 7.6;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 2.0;
    controlsRef.current = controls;

    // 3-point soft photography studio lighting rig matching Blender renders
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.0);
    keyLight.position.set(3.8, 5.2, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef5ff, 0.95);
    fillLight.position.set(-4.2, 1.8, 2.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
    rimLight.position.set(-1.5, 3.2, -4.4);
    scene.add(rimLight);

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0x9b907f, 0.72);
    scene.add(hemi);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    const shadow = createContactShadow();
    shadow.position.y = -1.16;
    scene.add(shadow);

    let disposed = false;
    let activeRig: CuttableRig | null = null;

    const mountModel = (rawGroup: THREE.Group, isScan: boolean) => {
      if (disposed) return;
      if (activeRig) {
        modelRoot.remove(activeRig.container);
        activeRig.dispose();
        activeRig = null;
      }
      const rig = buildCuttableRig(rawGroup, config, cutAxis);
      rig.setOpenAmount(currentOpenRef.current);
      modelRoot.add(rig.container);
      activeRig = rig;
      rigRef.current = rig;
      setCutHint(rig.cutHint);
      setIsRealScan(isScan);
    };

    // For real Blender GLB scans, wait cleanly for the scan (no cartoonish flash!)
    const glbMapping = GLB_MODEL_MAP[config.type];
    if (!glbMapping) {
      mountModel(buildFruitModel(config), false);
    } else {
      setIsRealScan(false);
      loadGLBFruit(glbMapping)
        .then((glbGroup) => {
          if (!disposed) {
            mountModel(glbGroup, true);
          }
        })
        .catch(() => {
          if (!disposed) {
            mountModel(buildFruitModel(config), false);
          }
        });
    }

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      // Damped smooth open/close interpolation for silky cut feel
      const diff = targetOpenRef.current - currentOpenRef.current;
      if (Math.abs(diff) > 0.001) {
        currentOpenRef.current += diff * Math.min(1, dt * 8.5);
        activeRig?.setOpenAmount(currentOpenRef.current);
      }

      activeRig?.updateFX(dt);

      // Gentle living bob when whole, steady inspection when cut open
      const bobAmp = THREE.MathUtils.lerp(0.048, 0.015, currentOpenRef.current);
      modelRoot.position.y = Math.sin(t * 1.4) * bobAmp;
      shadow.scale.set(
        1 + currentOpenRef.current * 0.24 - Math.sin(t * 1.4) * 0.03,
        1 + currentOpenRef.current * 0.14,
        1
      );

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          if (slashCanvasRef.current) {
            slashCanvasRef.current.width = w;
            slashCanvasRef.current.height = h;
          }
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      if (activeRig) {
        activeRig.dispose();
      }
      rigRef.current = null;
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            for (const val of Object.values(m)) {
              if (val instanceof THREE.Texture) val.dispose();
            }
            m.dispose();
          });
        }
      });
      envTex.dispose();
      renderer.dispose();
    };
  }, [config.type, config.primaryColor, config.secondaryColor, config.leafColor, config.scale, cutAxis]);

  const triggerCutOpen = () => {
    setSwipeMode(false);
    if (openAmount > 0.15) {
      setOpenAmount(0);
    } else {
      setAutoRotate(false);
      // Orient camera slightly forward to admire the juicy cut interior
      if (cameraRef.current && controlsRef.current) {
        if (cutAxis === 'vertical') {
          cameraRef.current.position.set(0.28, 0.22, 5.15);
        } else {
          cameraRef.current.position.set(0.15, 2.7, 4.55);
        }
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      rigRef.current?.triggerSliceFX();
      setOpenAmount(0.82);
    }
  };

  const handleAxisSwitch = (axis: CutAxis) => {
    if (axis === cutAxis) return;
    setCutAxis(axis);
    if (openAmount > 0.1 && cameraRef.current && controlsRef.current) {
      if (axis === 'vertical') {
        cameraRef.current.position.set(0.28, 0.22, 5.15);
      } else {
        cameraRef.current.position.set(0.15, 2.7, 4.55);
      }
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleReset = () => {
    setOpenAmount(0);
    setSwipeMode(false);
    setAutoRotate(true);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0.55, 0.42, 4.75);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleZoom = (delta: number) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const dir = cameraRef.current.position.clone().sub(controlsRef.current.target);
    const len = THREE.MathUtils.clamp(dir.length() + delta, 2.2, 6.8);
    dir.setLength(len);
    cameraRef.current.position.copy(controlsRef.current.target).add(dir);
    controlsRef.current.update();
  };

  // Interactive finger / mouse swipe-to-cut trail
  const clearSlash = () => {
    const cv = slashCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx?.clearRect(0, 0, cv.width, cv.height);
  };

  const onSlashDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    swipeStartRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    clearSlash();
  };

  const onSlashMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !swipeStartRef.current || !slashCanvasRef.current) return;
    const cv = slashCanvasRef.current;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const rect = cv.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.clearRect(0, 0, cv.width, cv.height);
    // Glowing silver chef's blade slash trail
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(swipeStartRef.current.x, swipeStartRef.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(swipeStartRef.current.x, swipeStartRef.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  };

  const onSlashUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !swipeStartRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - swipeStartRef.current.x;
    const dy = e.clientY - rect.top - swipeStartRef.current.y;
    const dist = Math.hypot(dx, dy);
    isDrawingRef.current = false;
    swipeStartRef.current = null;
    setTimeout(clearSlash, 260);
    if (dist > 45) {
      const nextAxis: CutAxis = Math.abs(dy) >= Math.abs(dx) ? 'vertical' : 'cross';
      setCutAxis(nextAxis);
      setSwipeMode(false);
      setAutoRotate(false);
      if (cameraRef.current && controlsRef.current) {
        if (nextAxis === 'vertical') cameraRef.current.position.set(0.28, 0.25, 4.3);
        else cameraRef.current.position.set(0.15, 2.25, 3.65);
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      setTimeout(() => {
        rigRef.current?.triggerSliceFX();
        setOpenAmount(0.85);
      }, 40);
    }
  };

  const bgGradient = bgColorSecondary
    ? `radial-gradient(circle at 32% 28%, ${bgColor} 0%, ${bgColorSecondary} 100%)`
    : bgColor;

  const btnStyle = isDarkBg
    ? 'bg-white/18 text-white hover:bg-white/30 border-white/25'
    : 'bg-white/85 text-[#101920] hover:bg-white border-black/10';

  if (webglError) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-[28px] ${className}`}
        style={{ background: bgGradient }}
      >
        <p className={`text-sm font-medium ${isDarkBg ? 'text-white' : 'text-[#101920]'}`}>
          3D preview unavailable in this browser
        </p>
      </div>
    );
  }

  const isCutOpen = openAmount > 0.08;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ background: bgGradient }}
    >
      {/* Studio vignette glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDarkBg
            ? 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.16) 0%, transparent 62%)'
            : 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.42) 0%, transparent 66%)',
        }}
      />

      <div
        ref={containerRef}
        className={`h-full w-full ${swipeMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        aria-label={`Interactive 3D view of ${config.type}`}
      />

      {/* Interactive Swipe-to-Cut Blade Overlay */}
      <canvas
        ref={slashCanvasRef}
        width={600}
        height={600}
        onPointerDown={onSlashDown}
        onPointerMove={onSlashMove}
        onPointerUp={onSlashUp}
        onPointerCancel={onSlashUp}
        className={`absolute inset-0 z-10 h-full w-full ${
          swipeMode ? 'pointer-events-auto cursor-crosshair touch-none' : 'pointer-events-none'
        }`}
      />

      {/* Real Blender Scan Badge (subtle top-left when below header pills) */}
      {!compact && isRealScan && (
        <div
          className={`pointer-events-none absolute left-3 top-12 z-10 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9.5px] font-semibold tracking-wide backdrop-blur-md sm:left-4 sm:top-16 sm:text-[10px] ${
            isDarkBg
              ? 'border-white/20 bg-black/30 text-white'
              : 'border-black/10 bg-white/80 text-[#0D3829]'
          }`}
        >
          <Sparkles className="h-2.5 w-2.5" />
          <span>Blender PBR Scan</span>
        </div>
      )}

      {/* Swipe instruction banner */}
      {canCut && swipeMode && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-4">
          <span className="rounded-full bg-[#0D3829]/92 px-3.5 py-1.5 text-[11px] font-semibold text-[#FFE333] shadow-lg backdrop-blur-md">
            Swipe across fruit to slice (vertical or horizontal)
          </span>
        </div>
      )}

      {/* Live Cut Controls Strip (appears smoothly when fruit is sliced!) */}
      {canCut && isCutOpen && (
        <div
          className="absolute inset-x-3 bottom-14 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/10 px-3 py-2 shadow-lg backdrop-blur-md sm:inset-x-4 sm:bottom-[58px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.95)' }}
        >
          <div className="flex items-center gap-1 rounded-full bg-[#EFEBE2] p-0.5">
            <button
              type="button"
              onClick={() => handleAxisSwitch('vertical')}
              style={{
                backgroundColor: cutAxis === 'vertical' ? '#0D3829' : 'transparent',
                color: cutAxis === 'vertical' ? '#FFFFFF' : '#101920',
              }}
              className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition cursor-pointer"
            >
              Vert
            </button>
            <button
              type="button"
              onClick={() => handleAxisSwitch('cross')}
              style={{
                backgroundColor: cutAxis === 'cross' ? '#0D3829' : 'transparent',
                color: cutAxis === 'cross' ? '#FFFFFF' : '#101920',
              }}
              className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition cursor-pointer"
            >
              Cross
            </button>
          </div>

          <label className="flex min-w-[100px] flex-1 items-center gap-2 text-[10.5px] font-semibold text-[#101920]">
            <span className="hidden sm:inline text-[#5C6266]">Open</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(openAmount * 100)}
              onChange={(e) => setOpenAmount(Number(e.target.value) / 100)}
              className="h-1.5 w-full cursor-pointer accent-[#0D3829]"
            />
          </label>

          {cutHint && (
            <span className="hidden text-[10px] font-medium text-[#5C6266] sm:inline">
              {cutHint}
            </span>
          )}
        </div>
      )}

      {/* Bottom Left: Interactive Cut Mode Bar */}
      {canCut && (
        <div
          className="absolute bottom-3 left-3 z-20 flex items-center gap-1 rounded-full border border-black/10 p-1 shadow-md backdrop-blur-md sm:bottom-4 sm:left-4"
          style={{ backgroundColor: 'rgba(255,255,255,0.96)' }}
        >
          <button
            type="button"
            onClick={triggerCutOpen}
            style={{
              backgroundColor: isCutOpen ? '#0D3829' : 'transparent',
              color: isCutOpen ? '#FFFFFF' : '#101920',
            }}
            className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition cursor-pointer"
          >
            <Scissors className="h-3 w-3" />
            <span>{isCutOpen ? 'Close' : 'Cut Open'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSwipeMode((v) => !v)}
            style={{
              backgroundColor: swipeMode ? '#DC3F49' : 'transparent',
              color: swipeMode ? '#FFFFFF' : '#3C4448',
            }}
            className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition cursor-pointer"
          >
            <span>Swipe Cut</span>
          </button>
        </div>
      )}

      {/* Compact 3D control pill (bottom-right) */}
      <div
        className={`absolute bottom-3 right-3 z-20 flex items-center gap-1 sm:bottom-4 sm:right-4 sm:gap-1.5 ${
          compact ? 'scale-90 origin-bottom-right' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => handleZoom(-0.65)}
          title="Zoom in"
          className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-8 sm:w-8 cursor-pointer ${btnStyle}`}
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.65)}
          title="Zoom out"
          className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-8 sm:w-8 cursor-pointer ${btnStyle}`}
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title={autoRotate ? 'Pause spin' : 'Auto spin'}
          className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-8 sm:w-8 cursor-pointer ${btnStyle}`}
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={handleReset}
          title="Reset 3D view"
          className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-8 sm:w-8 cursor-pointer ${btnStyle}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
