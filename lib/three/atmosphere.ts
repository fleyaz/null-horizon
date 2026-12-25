import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface AtmosphereHandle {
  group: THREE.Group;
  update: (time: number, dt: number, config: SceneConfig, reducedMotion: boolean) => void;
  dispose: () => void;
}

const SHAFT_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SHAFT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float fresnel = pow(abs(dot(vNormalView, vViewDir)), 1.7);
    float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
    float shimmer = 0.92 + 0.08 * sin(uTime * 0.4 + vUv.y * 8.0);
    float alpha = fresnel * verticalFade * uIntensity * 0.14 * shimmer;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const Y_MIN = -8.5;
const Y_SPAN = 14.3;
const Y_MAX = Y_MIN + Y_SPAN;

export function createAtmosphere(
  config: SceneConfig,
  isLowPower: boolean
): AtmosphereHandle {
  const group = new THREE.Group();
  group.name = 'AtmosphereGroup';

  // Overhead cold sanctum light shaft
  const shaftGeo = new THREE.CylinderGeometry(
    config.lighting.shaftRadius * 0.42,
    config.lighting.shaftRadius * 1.15,
    18,
    40,
    1,
    true
  );
  const shaftMat = new THREE.ShaderMaterial({
    vertexShader: SHAFT_VERTEX_SHADER,
    fragmentShader: SHAFT_FRAGMENT_SHADER,
    uniforms: {
      uColor: { value: new THREE.Color(config.palette.ink) },
      uIntensity: { value: config.lighting.shaftIntensity },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.position.y = 3.2;
  shaftMesh.name = 'volumetric_shaft';
  group.add(shaftMesh);

  // Curl/helix chaos filaments (head + lagging tail per line segment)
  const baseCount = Math.max(1, Math.floor(config.vertigo.filamentCount));
  const filamentCount = isLowPower ? Math.max(1, Math.floor(baseCount * 0.5)) : baseCount;
  const positions = new Float32Array(filamentCount * 6);
  const colors = new Float32Array(filamentCount * 6);

  const radiusBase = new Float32Array(filamentCount);
  const angle = new Float32Array(filamentCount);
  const yPos = new Float32Array(filamentCount);
  const angularFactor = new Float32Array(filamentCount);
  const verticalSpeed = new Float32Array(filamentCount);
  const seed = new Float32Array(filamentCount);
  const tailLag = new Float32Array(filamentCount);
  const baseR = new Float32Array(filamentCount);
  const baseG = new Float32Array(filamentCount);
  const baseB = new Float32Array(filamentCount);

  const signalColor = new THREE.Color(config.palette.signal);
  const inkColor = new THREE.Color(config.palette.ink);
  const mixColor = new THREE.Color();

  for (let i = 0; i < filamentCount; i++) {
    radiusBase[i] = 0.6 + Math.random() * 6.4;
    angle[i] = Math.random() * Math.PI * 2;
    yPos[i] = Y_MIN + Math.random() * Y_SPAN;
    angularFactor[i] = 0.35 + Math.random() * 0.55;
    verticalSpeed[i] = 0.18 + Math.random() * 0.55;
    seed[i] = Math.random();
    tailLag[i] = 0.28 + Math.random() * 0.3;

    mixColor.copy(signalColor).lerp(inkColor, Math.random());
    baseR[i] = mixColor.r;
    baseG[i] = mixColor.g;
    baseB[i] = mixColor.b;
  }

  const writePoint = (
    out: Float32Array,
    offset: number,
    a: number,
    y: number,
    radius: number,
    s: number,
    time: number
  ) => {
    const r = radius * (1 + 0.2 * Math.sin(time * 0.35 + s * 9.0 + y * 0.5));
    const theta = a + 0.38 * Math.sin(y * 0.52 + s * 5.0);
    out[offset] = Math.cos(theta) * r;
    out[offset + 1] = y;
    out[offset + 2] = Math.sin(theta) * r;
  };

  const verticalFade = (y: number) => {
    const bottom = Math.min(1, Math.max(0, (y - Y_MIN) / 2.2));
    const top = Math.min(1, Math.max(0, (Y_MAX - y) / 2.2));
    return bottom * top;
  };

  const simulate = (time: number, dt: number) => {
    for (let i = 0; i < filamentCount; i++) {
      const radius = radiusBase[i];
      const angularSpeed = angularFactor[i] * (2.4 / (1.0 + radius * 0.32));
      const vy = verticalSpeed[i];

      angle[i] += dt * angularSpeed;
      let headY = yPos[i] + dt * vy;
      if (headY > Y_MAX) headY -= Y_SPAN;
      yPos[i] = headY;

      const lag = tailLag[i];
      const tailAngle = angle[i] - angularSpeed * lag;
      let tailY = headY - vy * lag;
      if (tailY < Y_MIN) tailY += Y_SPAN;

      const i6 = i * 6;
      writePoint(positions, i6, angle[i], headY, radius, seed[i], time);
      writePoint(positions, i6 + 3, tailAngle, tailY, radius, seed[i], time);

      const headFade = verticalFade(headY);
      const tailFade = verticalFade(tailY);
      colors[i6] = baseR[i] * headFade;
      colors[i6 + 1] = baseG[i] * headFade;
      colors[i6 + 2] = baseB[i] * headFade;
      colors[i6 + 3] = baseR[i] * tailFade;
      colors[i6 + 4] = baseG[i] * tailFade;
      colors[i6 + 5] = baseB[i] * tailFade;
    }
  };

  simulate(0, 0);

  const filamentGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  filamentGeo.setAttribute('position', posAttr);
  filamentGeo.setAttribute('color', colAttr);

  const filamentMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const filaments = new THREE.LineSegments(filamentGeo, filamentMat);
  filaments.name = 'chaos_filaments';
  filaments.frustumCulled = false;
  group.add(filaments);

  // Lights: cold overhead key + abyssal rim
  const ambientLight = new THREE.HemisphereLight(
    config.palette.ink,
    config.palette.bg,
    config.lighting.ambientIntensity
  );
  const keyLight = new THREE.SpotLight(
    config.palette.ink,
    config.lighting.shaftIntensity * 45,
    30,
    Math.PI * 0.22,
    0.7,
    1.4
  );
  keyLight.position.set(0, 14, 0.5);

  const rimLight = new THREE.PointLight(
    config.palette.signal,
    config.lighting.rimIntensity * 12,
    18,
    1.6
  );
  rimLight.position.set(0, -3.8, 0);

  group.add(ambientLight, keyLight, rimLight);

  return {
    group,
    update: (time, dt, cfg, reducedMotion) => {
      shaftMat.uniforms.uTime.value = time;
      shaftMat.uniforms.uIntensity.value = cfg.lighting.shaftIntensity;
      ambientLight.intensity = cfg.lighting.ambientIntensity;
      rimLight.intensity = cfg.lighting.rimIntensity * 12;

      if (reducedMotion) return;

      simulate(time, Math.min(dt, 0.05));
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    },
    dispose: () => {
      shaftGeo.dispose();
      shaftMat.dispose();
      filamentGeo.dispose();
      filamentMat.dispose();
    },
  };
}
