import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface DistantCosmosHandle {
  group: THREE.Group;
  update: (time: number, dt: number, reducedMotion: boolean) => void;
  setBodiesVisible: (visible: boolean) => void;
  dispose: () => void;
}

const BODY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorStone;
  uniform vec3 uColorStoneLight;
  uniform vec3 uColorSignal;
  uniform vec3 uColorInk;

  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(vec3(-0.55, 0.7, 0.45));
    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float rim = pow(1.0 - ndv, 3.0);

    // Subtle latitudinal cloud banding across the dark obsidian planet
    float bands = 0.5 + 0.5 * sin(
      vLocalPos.y * 2.1 + sin(vLocalPos.x * 0.8 + vLocalPos.z * 0.6) * 1.4
    );
    vec3 base = mix(uColorStone * 1.1, uColorStoneLight * 1.4, bands);
    vec3 col = base * (0.3 + 0.9 * ndl);
    col += uColorSignal * 0.06 * bands * ndl;
    col += mix(uColorSignal, uColorInk, 0.45) * rim * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const FACET_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorBase;
  uniform vec3 uColorSignal;
  uniform vec3 uColorInk;

  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(vec3(-0.55, 0.7, 0.45));
    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float rim = pow(1.0 - ndv, 2.4);

    vec3 col = uColorBase * (0.35 + 0.9 * ndl);
    col += mix(uColorSignal, uColorInk, 0.4) * rim * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uInner;
  uniform float uOuter;

  varying vec3 vLocalPos;

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInner) / max(uOuter - uInner, 0.001), 0.0, 1.0);
    float bands = 0.5 + 0.5 * sin(t * 42.0 + sin(t * 11.0) * 1.6);
    float fine = 0.75 + 0.25 * sin(t * 120.0);
    float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.92, 1.0, t));
    vec3 col = mix(uColorA, uColorB, bands * fine);
    float alpha = (0.18 + 0.5 * bands) * edge;
    gl_FragColor = vec4(col, alpha);
  }
`;

const STAR_COUNT = 520;

export function createDistantCosmos(
  config: SceneConfig,
  isLowPower: boolean
): DistantCosmosHandle {
  const group = new THREE.Group();
  group.name = 'DistantCosmosGroup';

  const disposables: { dispose: () => void }[] = [];

  const stoneColor = new THREE.Color(config.palette.stone);
  const stoneLightColor = new THREE.Color(config.palette.stoneLight);
  const signalColor = new THREE.Color(config.palette.signal);
  const inkColor = new THREE.Color(config.palette.ink);

  // --- Ringed dark planet beyond the horizon ---
  const planetGroup = new THREE.Group();
  planetGroup.name = 'distant_ringed_planet';
  planetGroup.position.set(-30, -28, -165);

  const planetRadius = 4.5;
  const planetGeo = new THREE.SphereGeometry(planetRadius, 48, 32);
  const planetMat = new THREE.ShaderMaterial({
    vertexShader: BODY_VERTEX_SHADER,
    fragmentShader: PLANET_FRAGMENT_SHADER,
    uniforms: {
      uColorStone: { value: stoneColor },
      uColorStoneLight: { value: stoneLightColor },
      uColorSignal: { value: signalColor },
      uColorInk: { value: inkColor },
    },
  });
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  planetMesh.name = 'distant_planet_body';
  planetGroup.add(planetMesh);

  const ringInner = 6.8;
  const ringOuter = 10.8;
  const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 128, 1);
  const ringMat = new THREE.ShaderMaterial({
    vertexShader: RING_VERTEX_SHADER,
    fragmentShader: RING_FRAGMENT_SHADER,
    uniforms: {
      uColorA: { value: stoneLightColor },
      uColorB: { value: signalColor },
      uInner: { value: ringInner },
      uOuter: { value: ringOuter },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.name = 'distant_planet_ring';
  ringMesh.rotation.set(-Math.PI * 0.36, 0.15, 0.25);
  planetGroup.add(ringMesh);

  group.add(planetGroup);
  disposables.push(planetGeo, planetMat, ringGeo, ringMat);

  // --- Small orbital geometric satellite high in the sky ---
  const satelliteGroup = new THREE.Group();
  satelliteGroup.name = 'distant_orbital_satellite';
  satelliteGroup.position.set(49, -30, -160);
  satelliteGroup.rotation.set(0.35, 0.55, -0.3);

  const coreGeo = new THREE.OctahedronGeometry(1.25, 0);
  const coreMat = new THREE.ShaderMaterial({
    vertexShader: BODY_VERTEX_SHADER,
    fragmentShader: FACET_FRAGMENT_SHADER,
    uniforms: {
      uColorBase: { value: stoneLightColor },
      uColorSignal: { value: signalColor },
      uColorInk: { value: inkColor },
    },
  });
  const satelliteCore = new THREE.Mesh(coreGeo, coreMat);
  satelliteCore.name = 'satellite_core';
  satelliteGroup.add(satelliteCore);

  const coreEdgeGeo = new THREE.EdgesGeometry(coreGeo);
  const coreEdgeMat = new THREE.LineBasicMaterial({
    color: signalColor,
    transparent: true,
    opacity: 0.55,
    fog: false,
  });
  const satelliteEdges = new THREE.LineSegments(coreEdgeGeo, coreEdgeMat);
  satelliteCore.add(satelliteEdges);

  const orbitGeo = new THREE.TorusGeometry(3.0, 0.035, 6, 96);
  const orbitMat = new THREE.MeshBasicMaterial({
    color: signalColor,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    fog: false,
  });
  const orbitRingA = new THREE.Mesh(orbitGeo, orbitMat);
  orbitRingA.rotation.set(1.1, 0.3, 0.2);
  satelliteGroup.add(orbitRingA);

  const orbitGeoB = new THREE.TorusGeometry(3.7, 0.025, 6, 96);
  const orbitMatB = new THREE.MeshBasicMaterial({
    color: inkColor,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    fog: false,
  });
  const orbitRingB = new THREE.Mesh(orbitGeoB, orbitMatB);
  orbitRingB.rotation.set(0.4, 1.2, -0.3);
  satelliteGroup.add(orbitRingB);

  group.add(satelliteGroup);
  disposables.push(
    coreGeo,
    coreMat,
    coreEdgeGeo,
    coreEdgeMat,
    orbitGeo,
    orbitMat,
    orbitGeoB,
    orbitMatB
  );

  // --- Sparse deep-space starfield on a far dome above the horizon ---
  const starCount = isLowPower ? Math.floor(STAR_COUNT * 0.45) : STAR_COUNT;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starColor = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const yaw = (Math.random() - 0.5) * THREE.MathUtils.degToRad(120);
    const pitch = THREE.MathUtils.degToRad(-26 + Math.random() * 48);
    const dist = 150 + Math.random() * 90;
    const cosPitch = Math.cos(pitch);
    const i3 = i * 3;
    starPositions[i3] = Math.sin(yaw) * cosPitch * dist;
    starPositions[i3 + 1] = Math.sin(pitch) * dist;
    starPositions[i3 + 2] = -Math.cos(yaw) * cosPitch * dist;

    starColor.copy(inkColor).lerp(signalColor, Math.random() * 0.75);
    const brightness = 0.35 + Math.random() * 0.65;
    starColors[i3] = starColor.r * brightness;
    starColors[i3 + 1] = starColor.g * brightness;
    starColors[i3 + 2] = starColor.b * brightness;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.5,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.name = 'distant_starfield';
  group.add(stars);
  disposables.push(starGeo, starMat);

  return {
    group,
    setBodiesVisible: (visible: boolean) => {
      planetGroup.visible = visible;
      satelliteGroup.visible = visible;
    },
    update: (time: number, dt: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      const clampedDt = Math.min(dt, 0.05);
      planetMesh.rotation.y += clampedDt * 0.03;
      ringMesh.rotation.z += clampedDt * 0.012;
      satelliteCore.rotation.y += clampedDt * 0.35;
      satelliteCore.rotation.x = Math.sin(time * 0.25) * 0.18;
      orbitRingA.rotation.z += clampedDt * 0.14;
      orbitRingB.rotation.x += clampedDt * 0.1;
    },
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
