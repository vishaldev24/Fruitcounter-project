import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { FruitModelConfig, FruitModelType } from '../types';
import { createCutAppearance } from './fruitCutTextures';

export type CutAxis = 'vertical' | 'cross';

export interface GLBMapping {
  url: string;
  scale?: number;
  rot?: [number, number, number];
  tint?: string;
  clearcoat?: number;
  roughnessScale?: number;
}

export const GLB_MODEL_MAP: Partial<Record<FruitModelType, GLBMapping>> = {
  banana: {
    url: '/models/banana.glb',
    scale: 1.18,
    rot: [0.06, 0.28, 0.0],
    clearcoat: 0.14,
  },
  apple: {
    url: '/models/apple.glb',
    scale: 1.06,
    clearcoat: 0.45,
    roughnessScale: 0.85,
  },
  lime: {
    url: '/models/lime.glb',
    scale: 1.08,
    clearcoat: 0.34,
    roughnessScale: 0.92,
  },
  pomegranate: {
    url: '/models/pomegranate.glb',
    scale: 1.06,
    clearcoat: 0.32,
    roughnessScale: 0.94,
  },
  avocado: {
    url: '/models/avocado.glb',
    scale: 1.08,
    clearcoat: 0.22,
    roughnessScale: 1.0,
  },
  kiwi: {
    url: '/models/kiwi.glb',
    scale: 1.08,
    clearcoat: 0.06,
    roughnessScale: 1.05,
  },
  lychee: {
    url: '/models/lychee.glb',
    scale: 1.08,
    clearcoat: 0.24,
    roughnessScale: 0.95,
  },
  pear: {
    url: '/models/pear.glb',
    scale: 1.06,
    clearcoat: 0.36,
    roughnessScale: 0.88,
  },
  mosambi: {
    url: '/models/lemon.glb',
    tint: '#C2D450',
    scale: 1.08,
    clearcoat: 0.34,
    roughnessScale: 0.92,
  },
};

const gltfCache = new Map<string, Promise<THREE.Group>>();
const loader = new GLTFLoader();

export function loadGLBFruit(mapping: GLBMapping): Promise<THREE.Group> {
  let promise = gltfCache.get(mapping.url);
  if (!promise) {
    promise = new Promise<THREE.Group>((resolve, reject) => {
      loader.load(
        mapping.url,
        (gltf) => {
          resolve(gltf.scene);
        },
        undefined,
        (err) => reject(err)
      );
    });
    gltfCache.set(mapping.url, promise);
  }
  return promise.then((cached) => {
    const clone = cached.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Clone geometry & material safely so per-viewer clipping never collides
        child.geometry = child.geometry.clone();
        const origMat = child.material as THREE.MeshStandardMaterial;
        const mat = new THREE.MeshPhysicalMaterial({
          map: origMat.map ?? null,
          normalMap: origMat.normalMap ?? null,
          roughnessMap: origMat.roughnessMap ?? null,
          metalnessMap: origMat.metalnessMap ?? null,
          color: mapping.tint ? new THREE.Color(mapping.tint) : origMat.color.clone(),
          roughness: THREE.MathUtils.clamp(
            (origMat.roughness ?? 0.6) * (mapping.roughnessScale ?? 1.0),
            0.12,
            0.98
          ),
          metalness: 0.0,
          clearcoat: mapping.clearcoat ?? 0.25,
          clearcoatRoughness: 0.28,
          envMapIntensity: 1.25,
        });
        if (mapping.tint && mat.map) {
          // Subtle warm citrus tint blend while keeping scanned pores intact
          mat.color.set(mapping.tint).lerp(new THREE.Color('#FFFFFF'), 0.28);
        }
        child.material = mat;
        child.castShadow = false;
        child.receiveShadow = false;
      }
    });
    if (mapping.rot) {
      clone.rotation.set(mapping.rot[0], mapping.rot[1], mapping.rot[2]);
    }
    if (mapping.scale) {
      clone.scale.multiplyScalar(mapping.scale);
    }
    // Re-center bounding box precisely at (0,0,0) after rotation/scale
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);
    clone.position.sub(center);
    const wrap = new THREE.Group();
    wrap.add(clone);
    wrap.updateMatrixWorld(true);
    return wrap;
  });
}

// Studio softbox PMREM scene matching Blender's soft cream studio HDRI (0 KB download!)
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  // Soft warm cream studio cyclorama dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xf4efe6, side: THREE.BackSide })
  );
  envScene.add(dome);

  const makePanel = (
    w: number,
    h: number,
    color: number,
    intensity: number,
    pos: [number, number, number],
    look: [number, number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(look[0], look[1], look[2]);
    envScene.add(mesh);
  };

  // Classic 3-point photography softbox rig + subtle warm overhead diffuser
  makePanel(12, 8, 0xfffaf0, 3.8, [9, 8, 8], [0, 0, 0]);       // Key warm softbox
  makePanel(10, 10, 0xe8f2ff, 1.9, [-10, 3, 6], [0, 0, 0]);    // Cool fill softbox
  makePanel(14, 5, 0xffffff, 4.2, [0, 12, -3], [0, 0, 0]);     // Overhead specular strip
  makePanel(8, 8, 0xfff8eb, 3.0, [-3, 5, -11], [0, 0, 0]);     // Crisp rim kicker
  makePanel(22, 22, 0xe8dfd0, 0.72, [0, -8, 0], [0, 0, 0]);    // Warm studio counter bounce

  const tex = pmrem.fromScene(envScene, 0.035).texture;
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();
  return tex;
}

// Compute contoured polar silhouette polygon directly from real mesh vertices at the cut plane
function buildCutCapGeometry(
  source: THREE.Group,
  axis: CutAxis
): { geometry: THREE.ShapeGeometry; radius: number } {
  source.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(source);
  const size = new THREE.Vector3();
  fullBox.getSize(size);
  const center = new THREE.Vector3();
  fullBox.getCenter(center);

  // Sample plane coordinates:
  // vertical cut: plane x = center.x -> 2D coords (z, y)
  // cross cut:    plane y = center.y -> 2D coords (x, z)
  const BUCKETS = 36;
  const maxR = new Float32Array(BUCKETS);
  const tmp = new THREE.Vector3();
  const band = axis === 'vertical' ? size.x * 0.14 : size.y * 0.14;
  let hits = 0;

  source.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    const step = Math.max(1, Math.floor(pos.count / 6000));
    for (let i = 0; i < pos.count; i += step) {
      tmp.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      const dist = axis === 'vertical' ? Math.abs(tmp.x - center.x) : Math.abs(tmp.y - center.y);
      if (dist <= band) {
        const u = axis === 'vertical' ? tmp.z - center.z : tmp.x - center.x;
        const v = axis === 'vertical' ? tmp.y - center.y : tmp.z - center.z;
        const r = Math.hypot(u, v);
        let ang = Math.atan2(v, u);
        if (ang < 0) ang += Math.PI * 2;
        const idx = Math.min(BUCKETS - 1, Math.floor((ang / (Math.PI * 2)) * BUCKETS));
        if (r > maxR[idx]) maxR[idx] = r;
        hits++;
      }
    }
  });

  // Fallback oval if geometry was unusually sparse near center
  const fallbackRx = axis === 'vertical' ? size.z * 0.44 : size.x * 0.44;
  const fallbackRy = axis === 'vertical' ? size.y * 0.44 : size.z * 0.44;
  if (hits < 24) {
    for (let i = 0; i < BUCKETS; i++) {
      const a = (i / BUCKETS) * Math.PI * 2;
      maxR[i] = Math.hypot(Math.cos(a) * fallbackRx, Math.sin(a) * fallbackRy);
    }
  } else {
    // Interpolate any empty angular bucket
    for (let i = 0; i < BUCKETS; i++) {
      if (maxR[i] <= 0.001) {
        const prev = maxR[(i - 1 + BUCKETS) % BUCKETS];
        const next = maxR[(i + 1) % BUCKETS];
        maxR[i] = (prev + next) * 0.5 || Math.min(fallbackRx, fallbackRy) * 0.85;
      }
    }
  }

  // Smooth jagged outliers & inset slightly (0.955) so cap never peeks outside skin!
  const smoothR = new Float32Array(BUCKETS);
  let meanR = 0;
  let globalMax = 0.001;
  for (let i = 0; i < BUCKETS; i++) {
    const p = maxR[(i - 1 + BUCKETS) % BUCKETS];
    const c = maxR[i];
    const n = maxR[(i + 1) % BUCKETS];
    smoothR[i] = (p * 0.25 + c * 0.5 + n * 0.25) * 0.955;
    meanR += smoothR[i];
    if (smoothR[i] > globalMax) globalMax = smoothR[i];
  }
  meanR /= BUCKETS;

  const shape = new THREE.Shape();
  for (let i = 0; i < BUCKETS; i++) {
    const a = (i / BUCKETS) * Math.PI * 2;
    const x = Math.cos(a) * smoothR[i];
    const y = Math.sin(a) * smoothR[i];
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geom = new THREE.ShapeGeometry(shape, 1);
  // Normalize planar UVs cleanly to [0, 1] x [0, 1]
  const uv = geom.attributes.uv;
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, 0.5 + px / (globalMax * 2.02), 0.5 + py / (globalMax * 2.02));
  }
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return { geometry: geom, radius: meanR };
}

function cloneWithClipping(source: THREE.Group, plane: THREE.Plane): THREE.Group {
  const clone = source.clone(true);
  clone.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const clonedMats = mats.map((m) => {
      const c = m.clone();
      c.side = THREE.DoubleSide;
      c.clippingPlanes = [plane];
      c.clipShadows = false;
      return c;
    });
    obj.material = Array.isArray(obj.material) ? clonedMats : clonedMats[0];
  });
  return clone;
}

export interface CuttableRig {
  container: THREE.Group;
  setOpenAmount: (open01: number) => void;
  juiceColor: string;
  cutHint: string;
  triggerSliceFX: () => void;
  updateFX: (dt: number) => void;
  dispose: () => void;
}

export function buildCuttableRig(
  sourceGroup: THREE.Group,
  config: FruitModelConfig,
  axis: CutAxis
): CuttableRig {
  const container = new THREE.Group();
  const cutApp = createCutAppearance(config.type, config.primaryColor);
  const { geometry: capGeo, radius: capRadius } = buildCutCapGeometry(sourceGroup, axis);

  // Measure center for exact plane placement
  sourceGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(sourceGroup);
  const center = new THREE.Vector3();
  box.getCenter(center);

  // Cut plane normal
  const normal = axis === 'vertical' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const clipL = new THREE.Plane(normal.clone().negate(), axis === 'vertical' ? center.x : center.y);
  const clipR = new THREE.Plane(normal.clone(), axis === 'vertical' ? -center.x : -center.y);

  // Two opposing halves
  const leftHalf = new THREE.Group();
  const rightHalf = new THREE.Group();
  leftHalf.add(cloneWithClipping(sourceGroup, clipL));
  rightHalf.add(cloneWithClipping(sourceGroup, clipR));

  // Wet glistening cross-section cap material
  const capMat = new THREE.MeshPhysicalMaterial({
    map: cutApp.colorMap,
    bumpMap: cutApp.bumpMap,
    bumpScale: 0.028,
    roughness: cutApp.roughness,
    metalness: 0.0,
    clearcoat: cutApp.clearcoat,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });

  const capL = new THREE.Mesh(capGeo, capMat);
  const capR = new THREE.Mesh(capGeo, capMat);

  if (axis === 'vertical') {
    // Shape sits in XY; rotate so face looks along +X / -X (flush with cut plane)
    capL.rotation.y = Math.PI / 2;
    capL.position.set(center.x - 0.004, center.y, center.z);
    capR.rotation.y = -Math.PI / 2;
    capR.position.set(center.x + 0.004, center.y, center.z);
  } else {
    // Horizontal cross-section: face looks along +Y / -Y
    capL.rotation.x = -Math.PI / 2;
    capL.position.set(center.x, center.y - 0.004, center.z);
    capR.rotation.x = Math.PI / 2;
    capR.position.set(center.x, center.y + 0.004, center.z);
  }
  capL.visible = false;
  capR.visible = false;
  leftHalf.add(capL);
  rightHalf.add(capR);

  // Optional 3D protruding glossy seed pit on the RIGHT half (Avocado, Mango, Peach, Plum, Lychee!)
  let pitMesh: THREE.Mesh | null = null;
  if (cutApp.has3DPit) {
    const pSize = (cutApp.pitSize ?? 0.26) * Math.max(0.75, capRadius);
    const pitGeo = new THREE.SphereGeometry(pSize, 28, 22);
    const pitMat = new THREE.MeshPhysicalMaterial({
      color: cutApp.pitColor ?? '#6E3F20',
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });
    pitMesh = new THREE.Mesh(pitGeo, pitMat);
    if (axis === 'vertical') {
      pitMesh.scale.set(0.68, 1.15, 0.92);
      pitMesh.position.set(center.x + 0.015, center.y + (cutApp.pitOffsetY ?? 0), center.z);
    } else {
      pitMesh.scale.set(0.95, 0.7, 0.95);
      pitMesh.position.set(center.x, center.y + 0.01, center.z);
    }
    pitMesh.visible = false;
    rightHalf.add(pitMesh);
  }

  // Sleek stainless-steel chef's knife blade flash FX
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.08, -0.02);
  bladeShape.lineTo(1.5, -0.02);
  bladeShape.quadraticCurveTo(1.65, 0.08, 1.45, 0.2);
  bladeShape.lineTo(-0.08, 0.24);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ebef,
    metalness: 0.92,
    roughness: 0.16,
    transparent: true,
    opacity: 0,
  });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.visible = false;
  container.add(blade);

  // Subtle juice droplet burst particles
  const DROP_COUNT = 22;
  const dropGeo = new THREE.SphereGeometry(0.032, 10, 8);
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(cutApp.juiceColor),
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  interface Droplet {
    mesh: THREE.Mesh;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }
  const droplets: Droplet[] = [];
  for (let i = 0; i < DROP_COUNT; i++) {
    const m = new THREE.Mesh(dropGeo, dropMat);
    m.visible = false;
    container.add(m);
    droplets.push({ mesh: m, vel: new THREE.Vector3(), life: 0, maxLife: 0.7 });
  }

  let knifeTimer = -1;

  const setOpenAmount = (open01: number) => {
    const o = THREE.MathUtils.clamp(open01, 0, 1);
    const isCut = o > 0.015;
    capL.visible = isCut;
    capR.visible = isCut;
    if (pitMesh) pitMesh.visible = isCut;

    // Enable crisp seamless whole fruit when fully closed
    if (!isCut) {
      clipL.constant = 99;
      clipR.constant = 99;
      leftHalf.position.set(0, 0, 0);
      rightHalf.position.set(0, 0, 0);
      leftHalf.rotation.set(0, 0, 0);
      rightHalf.rotation.set(0, 0, 0);
      return;
    }

    const spread = o * (axis === 'vertical' ? 0.52 : 0.44);
    const tilt = o * 0.24;

    if (axis === 'vertical') {
      leftHalf.position.set(-spread, 0, o * 0.08);
      rightHalf.position.set(spread, 0, o * 0.08);
      leftHalf.rotation.set(0, -tilt, 0.05 * o);
      rightHalf.rotation.set(0, tilt, -0.05 * o);
      const pL = new THREE.Plane(new THREE.Vector3(-1, 0, 0), center.x);
      pL.applyMatrix4(
        new THREE.Matrix4().compose(
          leftHalf.position,
          new THREE.Quaternion().setFromEuler(leftHalf.rotation),
          leftHalf.scale
        )
      );
      clipL.copy(pL);
      const pR = new THREE.Plane(new THREE.Vector3(1, 0, 0), -center.x);
      pR.applyMatrix4(
        new THREE.Matrix4().compose(
          rightHalf.position,
          new THREE.Quaternion().setFromEuler(rightHalf.rotation),
          rightHalf.scale
        )
      );
      clipR.copy(pR);
    } else {
      leftHalf.position.set(0, -spread, 0);
      rightHalf.position.set(0, spread, 0);
      leftHalf.rotation.set(tilt * 0.65, 0, 0);
      rightHalf.rotation.set(-tilt * 0.45, 0, 0);
      const pL = new THREE.Plane(new THREE.Vector3(0, -1, 0), center.y);
      pL.applyMatrix4(
        new THREE.Matrix4().compose(
          leftHalf.position,
          new THREE.Quaternion().setFromEuler(leftHalf.rotation),
          leftHalf.scale
        )
      );
      clipL.copy(pL);
      const pR = new THREE.Plane(new THREE.Vector3(0, 1, 0), -center.y);
      pR.applyMatrix4(
        new THREE.Matrix4().compose(
          rightHalf.position,
          new THREE.Quaternion().setFromEuler(rightHalf.rotation),
          rightHalf.scale
        )
      );
      clipR.copy(pR);
    }
  };

  const triggerSliceFX = () => {
    knifeTimer = 0;
    blade.visible = true;
    // Burst glistening juice droplets out of the cut seam
    for (let i = 0; i < droplets.length; i++) {
      const d = droplets[i];
      const ang = (i / droplets.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 0.8 + Math.random() * 1.4;
      if (axis === 'vertical') {
        d.mesh.position.set(center.x, center.y + (Math.random() - 0.5) * 0.8, center.z + (Math.random() - 0.5) * 0.4);
        d.vel.set(Math.cos(ang) * spd * 0.7, Math.sin(ang) * spd * 0.8 + 0.6, (Math.random() - 0.2) * spd * 0.6);
      } else {
        d.mesh.position.set(center.x + (Math.random() - 0.5) * 0.8, center.y, center.z + (Math.random() - 0.5) * 0.4);
        d.vel.set(Math.cos(ang) * spd * 0.8, Math.random() * 1.2 + 0.4, Math.sin(ang) * spd * 0.8);
      }
      const sc = 0.5 + Math.random() * 1.1;
      d.mesh.scale.setScalar(sc);
      d.mesh.visible = true;
      d.life = 0;
      d.maxLife = 0.5 + Math.random() * 0.45;
    }
  };

  const updateFX = (dt: number) => {
    if (knifeTimer >= 0) {
      knifeTimer += dt;
      const p = Math.min(1, knifeTimer / 0.34);
      const ease = 1 - Math.pow(1 - p, 3);
      if (axis === 'vertical') {
        blade.rotation.set(0, -Math.PI / 2, 0);
        blade.position.set(center.x, THREE.MathUtils.lerp(1.55, -1.45, ease), 0.72);
      } else {
        blade.rotation.set(Math.PI / 2, 0, -0.35);
        blade.position.set(THREE.MathUtils.lerp(-1.65, 1.15, ease), center.y, 0.78);
      }
      bladeMat.opacity = p < 0.18 ? p * 5 : p > 0.68 ? (1 - p) * 3.1 : 0.9;
      if (p >= 1) {
        knifeTimer = -1;
        blade.visible = false;
      }
    }

    for (const d of droplets) {
      if (!d.mesh.visible) continue;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.mesh.visible = false;
        continue;
      }
      d.vel.y -= 3.8 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      const fade = 1 - d.life / d.maxLife;
      d.mesh.scale.multiplyScalar(0.985);
      dropMat.opacity = 0.85 * Math.min(1, fade * 1.4);
    }
  };

  container.add(leftHalf);
  container.add(rightHalf);
  setOpenAmount(0);

  return {
    container,
    setOpenAmount,
    juiceColor: cutApp.juiceColor,
    cutHint: cutApp.cutHint,
    triggerSliceFX,
    updateFX,
    dispose: () => {
      capGeo.dispose();
      cutApp.colorMap.dispose();
      cutApp.bumpMap.dispose();
      capMat.dispose();
      bladeGeo.dispose();
      bladeMat.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      if (pitMesh) {
        pitMesh.geometry.dispose();
        (pitMesh.material as THREE.Material).dispose();
      }
    },
  };
}
