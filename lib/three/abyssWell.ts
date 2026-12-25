import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface AbyssWellHandle {
  group: THREE.Group;
  update: (
    time: number,
    dt: number,
    config: SceneConfig,
    zoomPhase?: number,
    reducedMotion?: boolean
  ) => void;
  dispose: () => void;
}

interface WellRing {
  mesh: THREE.Group;
  index: number;
  wallMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.MeshBasicMaterial;
}

const TOP_OFFSET = 1.4;
const BAND_HEIGHT_FACTOR = 1.55;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function fract(x: number): number {
  return x - Math.floor(x);
}

function createRibBumpTexture(ribCount: number): THREE.CanvasTexture {
  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, width, height);

    const step = width / ribCount;
    for (let i = 0; i < ribCount; i++) {
      const x = i * step;
      const grad = ctx.createLinearGradient(x, 0, x + step, 0);
      grad.addColorStop(0, '#181818');
      grad.addColorStop(0.28, '#c8c8c8');
      grad.addColorStop(0.55, '#909090');
      grad.addColorStop(1, '#181818');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, step, height);
    }

    // Subtle horizontal weathering strata
    for (let y = 0; y < height; y += 3) {
      const alpha = (Math.sin(y * 0.47) * 0.5 + 0.5) * 0.16;
      ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, y, width, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

export function createAbyssWell(config: SceneConfig): AbyssWellHandle {
  const group = new THREE.Group();
  group.name = 'AbyssWellGroup';

  const bumpTex = createRibBumpTexture(config.well.ribCount);
  const disposables: { dispose: () => void }[] = [bumpTex];
  const rings: WellRing[] = [];

  const stoneBase = new THREE.Color(config.palette.stone);
  const stoneLight = new THREE.Color(config.palette.stoneLight);
  const signalColor = new THREE.Color(config.palette.signal);

  const wallGeo = new THREE.CylinderGeometry(1, 0.94, 1, 72, 1, true);
  const ledgeGeo = new THREE.RingGeometry(0.84, 1.06, 72);
  ledgeGeo.rotateX(-Math.PI / 2);
  const edgeGeo = new THREE.RingGeometry(0.996, 1.0, 96);
  edgeGeo.rotateX(-Math.PI / 2);
  disposables.push(wallGeo, ledgeGeo, edgeGeo);

  for (let i = 0; i < config.well.ringCount; i++) {
    const ringGroup = new THREE.Group();
    ringGroup.name = `abyss_ring_${i}`;

    const wallMat = new THREE.MeshStandardMaterial({
      color: stoneBase.clone(),
      roughness: 0.86,
      metalness: 0.18,
      bumpMap: bumpTex,
      bumpScale: 0.16,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      opacity: 0.28,
    });
    disposables.push(wallMat);

    // Inner ribbed cylinder wall (unit radius/height, scaled per frame in log-depth)
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.y = -0.5;
    ringGroup.add(wallMesh);

    // Top stepped ledge
    const ledgeMesh = new THREE.Mesh(ledgeGeo, wallMat);
    ringGroup.add(ledgeMesh);

    // Hairline geometric calibration ring
    const edgeMat = new THREE.MeshBasicMaterial({
      color: signalColor,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    });
    disposables.push(edgeMat);
    const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
    edgeMesh.position.y = 0.004;
    ringGroup.add(edgeMesh);

    group.add(ringGroup);
    rings.push({ mesh: ringGroup, index: i, wallMat, edgeMat });
  }

  return {
    group,
    update: (
      _time: number,
      dt: number,
      cfg: SceneConfig,
      zoomPhase = 0,
      reducedMotion = false
    ) => {
      const ringCount = rings.length;
      if (ringCount === 0) return;
      const totalDepth = cfg.well.ringCount * cfg.well.depthStep;
      const bandHeight = (totalDepth / ringCount) * BAND_HEIGHT_FACTOR;
      const clampedDt = Math.min(dt, 0.05);

      for (const { mesh, index, wallMat, edgeMat } of rings) {
        const p = fract(index / ringCount - zoomPhase);
        const radius = cfg.well.baseRadius * Math.pow(cfg.well.scaleDecay, p * ringCount);

        mesh.position.y = -p * totalDepth + TOP_OFFSET;
        mesh.scale.set(radius, bandHeight, radius);

        wallMat.color.copy(stoneBase).lerp(stoneLight, 0.25 * (1 - p));
        wallMat.roughness = 0.86 - p * 0.22;
        wallMat.metalness = 0.18 + p * 0.35;

        // Fade at both wrap boundaries for seamless recycling
        const fade = smoothstep(0.0, 0.12, p) * (1 - smoothstep(0.88, 1.0, p));
        const visible = fade > 0.002;
        mesh.visible = visible;
        if (visible) {
          wallMat.opacity = fade * 0.28;
          edgeMat.opacity = (0.09 + p * 0.18) * fade;

          if (!reducedMotion) {
            const dir = index % 2 === 0 ? 1 : -1;
            mesh.rotation.y += clampedDt * cfg.well.rotationSpeed * dir * (1 + p * 3.2);
          }
        }
      }
    },
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
