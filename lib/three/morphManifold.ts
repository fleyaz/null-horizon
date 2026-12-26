import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface MorphManifoldHandle {
  group: THREE.Group;
  update: (time: number, morphValue: number, config: SceneConfig) => void;
  dispose: () => void;
}

const MORPH_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aLogisticPos;
  attribute float aPhase;
  attribute float aAccent;

  uniform float uMorph;
  uniform float uTime;
  uniform float uPointSize;
  uniform float uPixelRatio;

  varying float vAccent;
  varying float vAlpha;

  void main() {
    float t = smoothstep(0.0, 1.0, uMorph);

    // Subtle helical twist during transition so the 2D->3D fold feels alive
    float twist = sin(t * 3.14159265) * (0.45 * (1.0 - abs(position.x) * 0.12));
    vec3 mixedPos = mix(position, aLogisticPos, t);
    float s = sin(twist * 0.35);
    float c = cos(twist * 0.35);
    mixedPos.xz = mat2(c, -s, s, c) * mixedPos.xz;

    // Gentle eternal breath
    mixedPos.y += sin(uTime * 0.8 + aPhase * 6.2831) * 0.035;

    vec4 mvPosition = modelViewMatrix * vec4(mixedPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(uPointSize * uPixelRatio * (10.0 / max(1.0, -mvPosition.z)), 1.0, 9.0);

    vAccent = aAccent;
    vAlpha = 0.45 + 0.45 * aAccent;
  }
`;

const MORPH_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uInkColor;
  uniform vec3 uSignalColor;

  varying float vAccent;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.05, d);
    vec3 color = mix(uInkColor, uSignalColor, vAccent);
    gl_FragColor = vec4(color, core * vAlpha);
  }
`;

function mandelbrotEscape(cx: number, cy: number, maxIter = 72): number {
  let zx = 0;
  let zy = 0;
  let iter = 0;
  while (zx * zx + zy * zy <= 4.0 && iter < maxIter) {
    const nx = zx * zx - zy * zy + cx;
    zy = 2.0 * zx * zy + cy;
    zx = nx;
    iter++;
  }
  return iter;
}

export function createMorphManifold(
  config: SceneConfig,
  isLowPower: boolean
): MorphManifoldHandle {
  const group = new THREE.Group();
  group.name = 'MorphManifoldGroup';

  const count = isLowPower
    ? Math.floor(config.morph.particleCount * 0.45)
    : config.morph.particleCount;

  const mandelbrotPos = new Float32Array(count * 3);
  const logisticPos = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const accents = new Float32Array(count);

  const span = config.morph.realAxisSpan;
  const height = config.morph.bifurcationHeight;
  // Map Mandelbrot real axis c in [-2.05, 0.55] -> world X in [-span/2, span/2]
  const cToWorldX = (c: number) => ((c + 0.75) / 2.6) * span;

  // 1) Half of particles: conjugate Logistic <-> Real-Axis Mandelbrot pairs
  const conjugateCount = Math.floor(count * 0.58);
  let idx = 0;

  while (idx < conjugateCount) {
    // Bias r toward [2.95, 4.0] where period-doubling & chaos live
    const u = Math.random();
    const r = u < 0.75 ? 2.95 + Math.random() * 1.05 : 2.0 + Math.random() * 0.95;
    // Topological conjugate: c = (r / 2) * (1 - r / 2)
    const cReal = (r * 0.5) * (1.0 - r * 0.5);
    const wx = cToWorldX(cReal);

    let x = 0.2 + Math.random() * 0.6;
    for (let k = 0; k < 110; k++) {
      x = r * x * (1.0 - x);
    }

    // Sample up to 4 attractor states per r
    const burst = Math.min(4, conjugateCount - idx);
    for (let b = 0; b < burst; b++) {
      x = r * x * (1.0 - x);
      const i3 = idx * 3;

      // Mandelbrot plane (XZ): spread symmetrically around real axis bulbs
      const bulbSpread = (x - 0.5) * 1.65;
      mandelbrotPos[i3] = wx + (Math.random() - 0.5) * 0.04;
      mandelbrotPos[i3 + 1] = -0.35 + (Math.random() - 0.5) * 0.05;
      mandelbrotPos[i3 + 2] = bulbSpread * (r > 3.5699 ? 1.1 : 0.75);

      // Logistic bifurcation tree (XY): rises vertically above exact conjugate cReal
      logisticPos[i3] = wx;
      logisticPos[i3 + 1] = (x - 0.15) * height;
      logisticPos[i3 + 2] = Math.sin(b * 1.57 + r * 3.0) * 0.18;

      phases[idx] = Math.random();
      accents[idx] = r > 3.5699 ? 0.85 : r > 3.0 ? 0.55 : 0.2;
      idx++;
    }
  }

  // 2) Remaining particles: full 2D Mandelbrot boundary & spirals -> upper chaos veil
  while (idx < count) {
    const cx = -2.05 + Math.random() * 2.6;
    const cy = (Math.random() - 0.5) * 2.4;
    const iter = mandelbrotEscape(cx, cy, 72);
    if (iter < 14 || iter >= 72) continue;

    const i3 = idx * 3;
    const wx = cToWorldX(cx);
    const wz = (cy / 1.2) * (span * 0.45);

    mandelbrotPos[i3] = wx;
    mandelbrotPos[i3 + 1] = -0.35 + (iter / 72) * 0.18;
    mandelbrotPos[i3 + 2] = wz;

    // When folded into Logistic mode, outer boundary filaments sweep into high-altitude attractors
    const normalizedC = THREE.MathUtils.clamp((-cx) / 2.0, 0, 1);
    logisticPos[i3] = wx;
    logisticPos[i3 + 1] = 0.4 + Math.pow(normalizedC, 0.7) * (height * 0.78) + Math.sin(cy * 6.0) * 0.35;
    logisticPos[i3 + 2] = wz * 0.22;

    phases[idx] = iter / 72;
    accents[idx] = iter > 36 ? 0.95 : 0.45;
    idx++;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(mandelbrotPos, 3));
  geometry.setAttribute('aLogisticPos', new THREE.BufferAttribute(logisticPos, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aAccent', new THREE.BufferAttribute(accents, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: MORPH_VERTEX_SHADER,
    fragmentShader: MORPH_FRAGMENT_SHADER,
    uniforms: {
      uMorph: { value: config.cameras.VOID.morph },
      uTime: { value: 0 },
      uPointSize: { value: config.morph.pointSize },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uInkColor: { value: new THREE.Color(config.palette.ink) },
      uSignalColor: { value: new THREE.Color(config.palette.signal) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'morph_particles';
  // Draw after the semi-transparent well rings so their walls never dim the additive glow
  points.renderOrder = 10;
  group.add(points);

  // Vertical conjugate tether lines aligning Mandelbrot bulbs to Logistic period-doubling nodes
  // r = 3.0 (c=-0.75), r = 3.449 (c=-1.249), r = 3.544 (c=-1.368), r_inf = 3.5699 (c=-1.401), r = 4.0 (c=-2.0)
  const tetherCs = [-0.75, -1.249, -1.368, -1.401, -2.0];
  const tetherPositions = new Float32Array(tetherCs.length * 6);
  tetherCs.forEach((cVal, i) => {
    const x = cToWorldX(cVal);
    tetherPositions[i * 6] = x;
    tetherPositions[i * 6 + 1] = -0.35;
    tetherPositions[i * 6 + 2] = 0;
    tetherPositions[i * 6 + 3] = x;
    tetherPositions[i * 6 + 4] = height * 0.92;
    tetherPositions[i * 6 + 5] = 0;
  });

  const tetherGeo = new THREE.BufferGeometry();
  tetherGeo.setAttribute('position', new THREE.BufferAttribute(tetherPositions, 3));
  const tetherMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(config.palette.signal),
    transparent: true,
    opacity: config.morph.tetherOpacity,
  });
  const tethers = new THREE.LineSegments(tetherGeo, tetherMat);
  tethers.name = 'conjugate_tethers';
  group.add(tethers);

  return {
    group,
    update: (time: number, morphValue: number, cfg: SceneConfig) => {
      material.uniforms.uMorph.value = morphValue;
      material.uniforms.uTime.value = time;
      material.uniforms.uPointSize.value = cfg.morph.pointSize;
      tetherMat.opacity = cfg.morph.tetherOpacity * THREE.MathUtils.smoothstep(morphValue, 0.15, 0.95);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      tetherGeo.dispose();
      tetherMat.dispose();
    },
  };
}
