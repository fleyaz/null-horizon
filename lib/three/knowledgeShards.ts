import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';
import { ExhibitId } from '@/lib/state/abyssStore';
import { exhibits, Exhibit, ExhibitMotif } from '@/lib/data/exhibits';

export interface KnowledgeShardsHandle {
  group: THREE.Group;
  pickables: THREE.Object3D[];
  getShardWorldPosition: (id: ExhibitId, target: THREE.Vector3) => boolean;
  getShardFocusFrame: (
    id: ExhibitId,
    outPosition: THREE.Vector3,
    outQuaternion: THREE.Quaternion
  ) => boolean;
  update: (
    time: number,
    dt: number,
    hoveredId: ExhibitId | null,
    activeId: ExhibitId | null,
    config: SceneConfig,
    reducedMotion: boolean,
    transitioning?: boolean
  ) => void;
  dispose: () => void;
}

const SHARD_IDS: ExhibitId[] = exhibits.map((exhibit) => exhibit.id);
const EXHIBIT_MAP = new Map(exhibits.map((exhibit) => [exhibit.id, exhibit]));

const SHARD_HALF_WIDTH = 0.46;
const SHARD_HALF_HEIGHT = 0.71;

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Deterministic irregular obsidian-fragment silhouette: varied corner chamfers
 * plus one notch cutting into a different side per shard.
 */
function createShardShape(index: number): THREE.Shape {
  const w = SHARD_HALF_WIDTH;
  const h = SHARD_HALF_HEIGHT;
  const rand = mulberry32(index * 131 + 7);
  const chamfer = () => 0.07 + rand() * 0.1;
  const cTL = chamfer();
  const cTR = chamfer();
  const cBR = chamfer();
  const cBL = chamfer();

  const notchSide = index % 4;
  const notchDepth = 0.08 + rand() * 0.09;
  const notchHalf = 0.09 + rand() * 0.07;
  const notchCenter = (rand() - 0.5) * 2; // -1..1
  const edgeRangeX = w - 0.22;
  const edgeRangeY = h - 0.24;

  const pts: [number, number][] = [];

  // Starting at the left edge near the top, going clockwise.
  pts.push([-w, h - cTL]);
  pts.push([-w + cTL, h]);

  if (notchSide === 0) {
    const cx = notchCenter * edgeRangeX;
    pts.push([cx - notchHalf, h]);
    pts.push([cx, h - notchDepth]);
    pts.push([cx + notchHalf, h]);
  }

  pts.push([w - cTR, h]);
  pts.push([w, h - cTR]);

  if (notchSide === 1) {
    const cy = notchCenter * edgeRangeY;
    pts.push([w, cy + notchHalf]);
    pts.push([w - notchDepth, cy]);
    pts.push([w, cy - notchHalf]);
  }

  pts.push([w, -h + cBR]);
  pts.push([w - cBR, -h]);

  if (notchSide === 2) {
    const cx = -notchCenter * edgeRangeX;
    pts.push([cx + notchHalf, -h]);
    pts.push([cx, -h + notchDepth]);
    pts.push([cx - notchHalf, -h]);
  }

  pts.push([-w + cBL, -h]);
  pts.push([-w, -h + cBL]);

  if (notchSide === 3) {
    const cy = -notchCenter * edgeRangeY;
    pts.push([-w, cy - notchHalf]);
    pts.push([-w + notchDepth, cy]);
    pts.push([-w, cy + notchHalf]);
  }

  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
}

function remapUVs(geometry: THREE.BufferGeometry): void {
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  if (!position || !uv) return;
  for (let i = 0; i < position.count; i++) {
    const u = THREE.MathUtils.clamp(
      (position.getX(i) + SHARD_HALF_WIDTH) / (SHARD_HALF_WIDTH * 2),
      0,
      1
    );
    const v = THREE.MathUtils.clamp(
      (position.getY(i) + SHARD_HALF_HEIGHT) / (SHARD_HALF_HEIGHT * 2),
      0,
      1
    );
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

// --- Dynamic mathematical engravings (drawn in a 256 x 384 design space) ---

const DESIGN_W = 256;
const DESIGN_H = 384;

function drawEulerMotif(
  ctx: CanvasRenderingContext2D,
  time: number,
  ink: string,
  signal: string
): void {
  const cx = 128;
  const cy = 188;
  const radius = 86;

  ctx.strokeStyle = hexToRgba(ink, 0.16);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 104, cy);
  ctx.lineTo(cx + 104, cy);
  ctx.moveTo(cx, cy - 104);
  ctx.lineTo(cx, cy + 104);
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(signal, 0.34);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const theta = time * 0.7;
  ctx.strokeStyle = hexToRgba(signal, 0.9);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, -theta, true);
  ctx.stroke();

  const px = cx + Math.cos(theta) * radius;
  const py = cy - Math.sin(theta) * radius;
  ctx.strokeStyle = hexToRgba(ink, 0.85);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(px, py);
  ctx.stroke();

  ctx.fillStyle = hexToRgba(signal, 0.95);
  ctx.beginPath();
  ctx.arc(px, py, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hexToRgba(signal, 0.18);
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fill();

  for (let k = 1; k <= 4; k++) {
    const trail = theta - k * 0.11;
    ctx.fillStyle = hexToRgba(ink, 0.4 - k * 0.07);
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(trail) * radius,
      cy - Math.sin(trail) * radius,
      1.6,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawBifurcationMotif(
  ctx: CanvasRenderingContext2D,
  time: number,
  ink: string,
  signal: string,
  quality: number
): void {
  const x0 = 30;
  const x1 = 226;
  const yTop = 82;
  const yBottom = 312;
  const rMin = 2.5;
  const rMax = 4;

  const columns = Math.max(20, Math.floor(62 * quality));
  for (let i = 0; i < columns; i++) {
    const r = rMin + (i / (columns - 1)) * (rMax - rMin);
    let x = 0.5;
    for (let k = 0; k < 70; k++) x = r * x * (1 - x);
    const columnsX = x0 + ((r - rMin) / (rMax - rMin)) * (x1 - x0);
    ctx.fillStyle = hexToRgba(ink, 0.42);
    for (let k = 0; k < 14; k++) {
      x = r * x * (1 - x);
      const y = yBottom - x * (yBottom - yTop);
      ctx.fillRect(columnsX, y, 1, 1);
    }
  }

  // Bright orbit marker drifting through the chaotic regime
  const rNow = 3.15 + (0.5 + 0.5 * Math.sin(time * 0.35)) * 0.8;
  const markerX = x0 + ((rNow - rMin) / (rMax - rMin)) * (x1 - x0);
  ctx.strokeStyle = hexToRgba(signal, 0.4);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(markerX, yTop - 8);
  ctx.lineTo(markerX, yBottom + 6);
  ctx.stroke();

  let x = 0.5;
  for (let k = 0; k < 110; k++) x = rNow * x * (1 - x);
  ctx.fillStyle = hexToRgba(signal, 0.95);
  for (let k = 0; k < 28; k++) {
    x = rNow * x * (1 - x);
    const y = yBottom - x * (yBottom - yTop);
    ctx.beginPath();
    ctx.arc(markerX, y, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStochasticMotif(
  ctx: CanvasRenderingContext2D,
  time: number,
  ink: string,
  signal: string,
  quality: number
): void {
  const paths = quality > 0.7 ? 4 : 3;
  const samples = quality > 0.7 ? 64 : 40;
  for (let p = 0; p < paths; p++) {
    const phase = p * 1.73;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = 26 + t * 204;
      const y =
        198 +
        Math.sin(t * Math.PI * 2.6 + time * 0.55 + phase) * (30 - p * 3) +
        Math.sin(t * Math.PI * 5.1 - time * 0.35 + phase * 1.7) * 17 +
        Math.sin(t * Math.PI * 8.3 + time * 0.9 + phase * 0.6) * 8;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      p === 0 ? hexToRgba(signal, 0.88) : hexToRgba(ink, 0.34 - p * 0.05);
    ctx.lineWidth = p === 0 ? 2 : 1.2;
    ctx.stroke();
  }

  // Faint heat-kernel contours
  ctx.strokeStyle = hexToRgba(signal, 0.18);
  ctx.lineWidth = 1;
  for (let c = 1; c <= 3; c++) {
    ctx.beginPath();
    ctx.ellipse(128, 214, 40 * c + Math.sin(time * 0.4) * 4, 16 * c, 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawItoMotif(
  ctx: CanvasRenderingContext2D,
  time: number,
  ink: string,
  signal: string
): void {
  const originX = 36;
  const originY = 252;
  const span = 184;

  // Time axis and faint drift guide
  ctx.strokeStyle = hexToRgba(ink, 0.18);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(originX + span, originY);
  ctx.stroke();

  // Brownian sample paths: rough noise around a deterministic drift
  for (let p = 0; p < 3; p++) {
    const phase = p * 1.9;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const x = originX + t * span;
      const noise =
        Math.sin(t * 27 + phase) * 15 +
        Math.sin(t * 61 + phase * 1.7) * 7 +
        Math.sin(t * 11 + time * 0.35 + phase) * 9;
      const y = originY - t * 44 + noise;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      p === 0 ? hexToRgba(signal, 0.86) : hexToRgba(ink, 0.3 - p * 0.06);
    ctx.lineWidth = p === 0 ? 1.8 : 1.1;
    ctx.stroke();
  }

  // Finite-variation drift baseline
  ctx.strokeStyle = hexToRgba(ink, 0.48);
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(originX + span, originY - 44);
  ctx.stroke();
  ctx.setLineDash([]);

  // Quadratic variation bars (sum of squared increments)
  const active = Math.floor((0.5 + 0.5 * Math.sin(time * 0.45)) * 11);
  for (let i = 0; i < 12; i++) {
    const x = originX + 6 + i * ((span - 12) / 11);
    const h = 6 + Math.abs(Math.sin(i * 1.7 + 0.6)) * 18 + (i === active ? 6 : 0);
    ctx.fillStyle = i === active ? hexToRgba(signal, 0.85) : hexToRgba(ink, 0.28);
    ctx.fillRect(x, originY + 34 - h, 4, h);
  }

  // Itô correction bracket near the endpoint
  ctx.strokeStyle = hexToRgba(signal, 0.55);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(originX + span - 22, originY - 88, 14, Math.PI * 0.2, Math.PI * 1.35);
  ctx.stroke();
}

function drawAttentionMotif(
  ctx: CanvasRenderingContext2D,
  time: number,
  ink: string,
  signal: string
): void {
  const n = 6;
  const cell = 21;
  const gridX = 64;
  const gridY = 96;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const wave = 0.5 + 0.5 * Math.sin(time * 0.6 + r * 1.05 + c * 0.85);
      const weight = wave * wave;
      const x = gridX + c * cell;
      const y = gridY + r * cell;
      ctx.fillStyle = hexToRgba(signal, 0.05 + weight * 0.6);
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  ctx.strokeStyle = hexToRgba(ink, 0.18);
  ctx.lineWidth = 1;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(gridX + i * cell, gridY);
    ctx.lineTo(gridX + i * cell, gridY + n * cell);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gridX, gridY + i * cell);
    ctx.lineTo(gridX + n * cell, gridY + i * cell);
    ctx.stroke();
  }

  // Query → key connection sweep
  const activeRow = (0.5 + 0.5 * Math.sin(time * 0.35)) * (n - 1);
  const qx = gridX + n * cell + 12;
  const qy = gridY + activeRow * cell + cell / 2;
  ctx.fillStyle = hexToRgba(ink, 0.85);
  ctx.beginPath();
  ctx.arc(qx, qy, 3, 0, Math.PI * 2);
  ctx.fill();
  for (let c = 0; c < n; c++) {
    const ky = gridY + c * cell + cell / 2;
    const kx = gridX - 10;
    ctx.strokeStyle = hexToRgba(signal, 0.16 + 0.12 * (0.5 + 0.5 * Math.sin(time + c)));
    ctx.beginPath();
    ctx.moveTo(qx, qy);
    ctx.lineTo(kx, ky);
    ctx.stroke();
  }
}

function drawStaticLayer(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  exhibit: Exhibit,
  palette: SceneConfig['palette']
): void {
  ctx.save();
  ctx.scale(canvasWidth / DESIGN_W, canvasHeight / DESIGN_H);

  const bg = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
  bg.addColorStop(0, '#0b1119');
  bg.addColorStop(0.55, '#080d14');
  bg.addColorStop(1, '#060a10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  // Obsidian strata scratches (deterministic per shard)
  const seed = SHARD_IDS.indexOf(exhibit.id) * 97 + 11;
  const rand = mulberry32(seed);
  ctx.strokeStyle = hexToRgba(palette.stoneLight, 0.18);
  ctx.lineWidth = 1;
  for (let g = 0; g < 36; g++) {
    const x = rand() * DESIGN_W;
    const y = rand() * DESIGN_H;
    const len = 6 + rand() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 3);
    ctx.stroke();
  }

  ctx.fillStyle = hexToRgba(palette.signal, 0.75);
  ctx.font = '11px monospace';
  ctx.fillText(exhibit.code, 22, 34);
  ctx.fillStyle = hexToRgba(palette.ink, 0.4);
  ctx.font = '8px monospace';
  ctx.fillText('INVARIANT', 22, 356);

  // Subtle inner vignette to keep the edge dark
  const vignette = ctx.createRadialGradient(128, 192, 60, 128, 192, 230);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(3,5,8,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  ctx.restore();
}

function drawMotifLayer(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  exhibit: Exhibit,
  time: number,
  palette: SceneConfig['palette'],
  lowPower: boolean
): void {
  const ink = palette.ink;
  const signal = palette.signal;
  const quality = lowPower ? 0.5 : 1;

  ctx.save();
  ctx.scale(canvasWidth / DESIGN_W, canvasHeight / DESIGN_H);

  const motif: ExhibitMotif = exhibit.motif;
  if (motif === 'euler') {
    drawEulerMotif(ctx, time, ink, signal);
  } else if (motif === 'bifurcation') {
    drawBifurcationMotif(ctx, time, ink, signal, quality);
  } else if (motif === 'stochastic') {
    drawStochasticMotif(ctx, time, ink, signal, quality);
  } else if (motif === 'ito') {
    drawItoMotif(ctx, time, ink, signal);
  } else {
    drawAttentionMotif(ctx, time, ink, signal);
  }

  ctx.restore();
}

interface EngravingTier {
  width: number;
  height: number;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  staticCanvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
}

interface ShardNode {
  id: ExhibitId;
  exhibit: Exhibit;
  pivot: THREE.Group;
  tiltGroup: THREE.Group;
  spiralAngle: number;
  shardIndex: number;
  baseRotY: number;
  spinAngle: number;
  spinSpeed: number;
  tiltAngle: number;
  tiltVel: number;
  lift: number;
  liftVel: number;
  frameMat: THREE.MeshBasicMaterial;
  material: THREE.MeshStandardMaterial;
  idleTier: EngravingTier;
  activeTier: EngravingTier | null;
  currentTier: EngravingTier;
  lastDrawAt: number;
}

export function createKnowledgeShards(
  config: SceneConfig,
  isLowPower = false
): KnowledgeShardsHandle {
  const group = new THREE.Group();
  group.name = 'KnowledgeShardsGroup';

  const pickables: THREE.Object3D[] = [];
  const disposables: { dispose: () => void }[] = [];

  const nodes: ShardNode[] = [];
  const idleWidth = isLowPower ? 112 : 192;
  const idleHeight = isLowPower ? 168 : 288;
  const activeWidth = isLowPower ? 168 : 512;
  const activeHeight = isLowPower ? 252 : 768;
  const idleInterval = isLowPower ? 1 / 4 : 1 / 6;

  const makeTier = (exhibit: Exhibit, width: number, height: number): EngravingTier => {
    const staticCanvas = document.createElement('canvas');
    staticCanvas.width = width;
    staticCanvas.height = height;
    const staticCtx = staticCanvas.getContext('2d');
    if (staticCtx) {
      drawStaticLayer(staticCtx, width, height, exhibit, config.palette);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 4;
    disposables.push(texture);
    return { width, height, canvas, ctx, staticCanvas, texture };
  };

  const drawTier = (tier: EngravingTier, exhibit: Exhibit, time: number) => {
    const ctx = tier.ctx;
    if (!ctx) return;
    ctx.drawImage(tier.staticCanvas, 0, 0);
    drawMotifLayer(ctx, tier.width, tier.height, exhibit, time, config.palette, isLowPower);
    tier.texture.needsUpdate = true;
  };

  SHARD_IDS.forEach((id, i) => {
    const exhibit = EXHIBIT_MAP.get(id);
    if (!exhibit) return;

    // Logarithmic spiral placement above the abyss rim
    const angle = i * ((Math.PI * 2) / SHARD_IDS.length) + 0.35;
    const radius = config.shards.orbitRadius * (0.88 + i * 0.06);
    const y = config.shards.baseHeight + i * config.shards.heightStep;

    const pivot = new THREE.Group();
    pivot.name = `shard_0${i + 1}`;
    pivot.userData.exhibitId = id;
    pivot.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

    const rotY = -angle + Math.PI * 0.5;
    pivot.rotation.y = rotY;

    // Irregular obsidian fragment geometry
    const shape = createShardShape(i);
    const slabGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.013,
      bevelSize: 0.013,
      bevelSegments: 2,
      curveSegments: 1,
      steps: 1,
    });
    slabGeo.translate(0, 0, -0.035);
    remapUVs(slabGeo);
    const frameGeo = new THREE.EdgesGeometry(slabGeo, 24);
    disposables.push(slabGeo, frameGeo);

    const idleTier = makeTier(exhibit, idleWidth, idleHeight);
    drawTier(idleTier, exhibit, 0);

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: idleTier.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: idleTier.texture,
      emissiveIntensity: 0.95,
      roughness: 0.38,
      metalness: 0.35,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const rimColor = new THREE.Color(config.palette.signal);
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSteleRimColor = { value: rimColor };
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform vec3 uSteleRimColor;'
        )
        .replace(
          '#include <normal_fragment_begin>',
          '#include <normal_fragment_begin>\n  float steleRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);\n  totalEmissiveRadiance += uSteleRimColor * steleRim * 0.55;'
        );
    };
    mat.customProgramCacheKey = () => 'stele-rim-v1';
    disposables.push(mat);

    const tiltGroup = new THREE.Group();
    pivot.add(tiltGroup);

    const mesh = new THREE.Mesh(slabGeo, mat);
    mesh.name = `shard_mesh_${id}`;
    mesh.userData.exhibitId = id;
    tiltGroup.add(mesh);
    pickables.push(mesh);

    const frameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.palette.signal),
      transparent: true,
      opacity: 0.35,
    });
    disposables.push(frameMat);
    const wire = new THREE.LineSegments(frameGeo, frameMat);
    tiltGroup.add(wire);

    group.add(pivot);
    nodes.push({
      id,
      exhibit,
      pivot,
      tiltGroup,
      spiralAngle: angle,
      shardIndex: i,
      baseRotY: rotY,
      spinAngle: 0,
      spinSpeed: 0.1 + ((i * 37) % 7) * 0.01,
      tiltAngle: 0,
      tiltVel: 0,
      lift: 0,
      liftVel: 0,
      frameMat,
      material: mat,
      idleTier,
      activeTier: null,
      currentTier: idleTier,
      lastDrawAt: 0,
    });
  });

  let accumulator = 0;
  const FIXED_DT = 1 / 120;
  const tmpParentQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  const setTier = (node: ShardNode, tier: EngravingTier) => {
    if (node.currentTier === tier) return;
    node.currentTier = tier;
    node.material.map = tier.texture;
    node.material.emissiveMap = tier.texture;
  };

  return {
    group,
    pickables,
    getShardWorldPosition: (id: ExhibitId, target: THREE.Vector3) => {
      const found = nodes.find((n) => n.id === id);
      if (!found) return false;
      found.pivot.updateWorldMatrix(true, false);
      found.pivot.getWorldPosition(target);
      return true;
    },
    getShardFocusFrame: (
      id: ExhibitId,
      outPosition: THREE.Vector3,
      outQuaternion: THREE.Quaternion
    ) => {
      const found = nodes.find((n) => n.id === id);
      if (!found) return false;
      found.pivot.updateWorldMatrix(true, false);
      found.pivot.getWorldPosition(outPosition);
      if (found.pivot.parent) {
        found.pivot.parent.getWorldQuaternion(tmpParentQuat);
      } else {
        tmpParentQuat.identity();
      }
      tmpEuler.set(0, found.baseRotY + found.spinAngle, 0);
      outQuaternion.setFromEuler(tmpEuler);
      outQuaternion.premultiply(tmpParentQuat);
      return true;
    },
    update: (time, dt, hoveredId, activeId, cfg, reducedMotion, transitioning = false) => {
      const clampedDt = Math.min(dt, 0.05);
      accumulator += clampedDt;

      const k = cfg.shards.springStiffness;
      const c = cfg.shards.springDamping;

      while (accumulator >= FIXED_DT) {
        for (const node of nodes) {
          const isHovered = hoveredId === node.id;
          const isActive = activeId === node.id;
          const targetTilt = reducedMotion
            ? 0
            : isActive
              ? -cfg.shards.hoverTilt * 0.6
              : isHovered
                ? cfg.shards.hoverTilt
                : 0;
          const targetLift = reducedMotion ? 0 : isActive ? 0.32 : isHovered ? 0.16 : 0;

          const accTilt = -k * (node.tiltAngle - targetTilt) - c * node.tiltVel;
          node.tiltVel += accTilt * FIXED_DT;
          node.tiltAngle += node.tiltVel * FIXED_DT;

          const accLift = -k * (node.lift - targetLift) - c * node.liftVel;
          node.liftVel += accLift * FIXED_DT;
          node.lift += node.liftVel * FIXED_DT;
        }
        accumulator -= FIXED_DT;
      }

      const focusMode = activeId !== null;
      const dimFade = reducedMotion ? 1 : 1 - Math.exp(-6 * clampedDt);
      nodes.forEach((node, i) => {
        if (!reducedMotion) {
          node.spinAngle += clampedDt * node.spinSpeed;
        }
        const floatY = reducedMotion ? 0 : Math.sin(time * 0.65 + i * 1.3) * 0.06;
        const liveRadius = cfg.shards.orbitRadius * (0.88 + node.shardIndex * 0.06);
        node.pivot.position.x = Math.cos(node.spiralAngle) * liveRadius;
        node.pivot.position.z = Math.sin(node.spiralAngle) * liveRadius;
        node.pivot.position.y =
          cfg.shards.baseHeight + node.shardIndex * cfg.shards.heightStep + floatY + node.lift;
        node.tiltGroup.rotation.x = node.tiltAngle;
        node.pivot.rotation.y = node.baseRotY + node.spinAngle;

        const isActive = activeId === node.id;
        const highlight = hoveredId === node.id || isActive;
        const dimmed = focusMode && !isActive;
        node.material.opacity = THREE.MathUtils.lerp(
          node.material.opacity,
          dimmed ? 0.05 : 1,
          dimFade
        );
        node.frameMat.opacity = THREE.MathUtils.lerp(
          node.frameMat.opacity,
          (highlight ? 0.92 : 0.28) * (dimmed ? 0.12 : 1),
          dimFade
        );
      });

      // Orbit (revolution) of all steles around the central vertical axis
      group.rotation.y = reducedMotion ? 0 : time * cfg.shards.orbitSpeed;

      // Engraving redraws/uploads: paused during camera transitions, then the
      // focused stele gets a high-resolution tier and at most one upload runs per frame.
      if (!reducedMotion && !transitioning) {
        const activeNode = activeId
          ? nodes.find((node) => node.id === activeId) ?? null
          : null;

        if (activeNode) {
          if (!activeNode.activeTier) {
            activeNode.activeTier = makeTier(activeNode.exhibit, activeWidth, activeHeight);
          }
          const swapping = activeNode.currentTier !== activeNode.activeTier;
          setTier(activeNode, activeNode.activeTier);
          // Focused stele: draw the high-res engraving once after the camera
          // settles, then keep the texture static while focus remains. Periodic
          // canvas redraws/uploads at 6 Hz caused visible stutter on the locked stele.
          if (swapping) {
            drawTier(activeNode.activeTier, activeNode.exhibit, time);
            activeNode.lastDrawAt = time;
          }
        }

        for (const node of nodes) {
          if (node !== activeNode) {
            setTier(node, node.idleTier);
          }
        }

        if (!activeNode) {
          let candidate: ShardNode | null = null;
          let oldestOverdue = 0;
          for (const node of nodes) {
            if (node === activeNode) continue;
            const overdue = time - node.lastDrawAt;
            if (overdue >= idleInterval && overdue > oldestOverdue) {
              oldestOverdue = overdue;
              candidate = node;
            }
          }
          if (candidate) {
            drawTier(candidate.idleTier, candidate.exhibit, time);
            candidate.lastDrawAt = time;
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
