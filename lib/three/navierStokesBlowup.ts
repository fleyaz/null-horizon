import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface NavierStokesBlowupHandle {
  group: THREE.Group;
  update: (time: number, dt: number, reducedMotion: boolean, presence?: number) => void;
  dispose: () => void;
}

const RING_PLANE_SIZE = 220;
const BEAM_PLANE_WIDTH = 320;
const BEAM_PLANE_HEIGHT = 110;

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const NOISE_FUNCTIONS = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float amp = 0.5;
    float sum = 0.0;
    mat2 rot = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < OCTAVES; i++) {
      sum += amp * vnoise(p);
      p = rot * p + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return sum;
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uTurbulence;
  uniform float uRotation;
  uniform float uCoreGlow;
  uniform vec3 uInk;
  uniform vec3 uSignal;
  uniform vec3 uStone;
  uniform vec3 uStoneLight;

  varying vec2 vUv;

  ${NOISE_FUNCTIONS}

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 0.995) discard;

    float ang = atan(p.y, p.x);
    float rot = uTime * 0.05 * uRotation;
    // Differential vortex spin: the inner rim turns faster than the outer wall.
    float swirl = ang + rot * (1.25 / (r + 0.22));
    vec2 cs = vec2(cos(swirl), sin(swirl));
    float drift = uTime * 0.02 * uRotation;

    // Two FBM fields + cheap octave noise keep the shader fast over the huge sky disc.
    float n1 = fbm(cs * 1.95 + vec2(r * 2.8 - drift, drift * 0.6 + 4.1));
    float n2 = fbm(cs * 4.3 + vec2(r * 5.6 + drift * 1.1, -drift * 0.5 + 1.3));
    float fine = vnoise(cs * 10.5 + vec2(r * 11.0 - drift * 1.6, drift * 1.1 + 6.4));
    float fine2 = vnoise(cs * 21.0 + vec2(r * 19.0 + drift * 0.7, -drift * 1.3 + 2.2));
    float detail = fine * 0.62 + fine2 * 0.38;

    float warp = (n1 - 0.5) * 2.0 + (n2 - 0.5) * 0.9;
    float cloudA = clamp(n1 * 0.3 + n2 * 0.78 + detail * 0.22 - 0.08, 0.0, 1.0);
    float cloudB = clamp(n2 * 0.55 + detail * 0.62, 0.0, 1.0);
    float billow = smoothstep(0.3, 0.78, n2 * 0.55 + detail * 0.62);

    float inner = 0.52 + warp * 0.05 * uTurbulence + (billow - 0.5) * 0.045 * uTurbulence;

    // --- Tunnel wall: concentric vortex striations ---
    float wallMask = smoothstep(inner, inner + 0.022, r);
    float outerFade = 1.0 - smoothstep(0.7, 0.985, r + warp * 0.05);
    float bandT = clamp((r - inner) / max(0.985 - inner, 0.05), 0.0, 1.0);

    float lane = 0.5 + 0.5 * sin(bandT * 15.0 + warp * 2.4 + cloudA * 2.0);
    float phase = bandT * 58.0 + warp * 2.6 + swirl * 0.65;
    float l1 = pow(0.5 + 0.5 * sin(phase), 5.0);
    float l2 = pow(0.5 + 0.5 * sin(phase * 2.17 + 1.3 + n2 * 1.5), 7.0);
    float l3 = pow(0.5 + 0.5 * sin(phase * 4.3 - 0.8 + warp * 2.0), 10.0);
    float streak = pow(0.5 + 0.5 * sin(swirl * 26.0 + cloudA * 5.5 + bandT * 3.0), 12.0) * 0.25;
    float lines = l1 * 0.55 + l2 * 0.28 + l3 * 0.15 + streak;

    float radialShade = mix(1.0, 0.36, smoothstep(0.0, 1.0, bandT));
    float cloudShade = 0.55 + 0.65 * cloudA;
    vec3 wallBase = mix(uStone * 0.9, uStoneLight * 1.45, cloudShade * 0.75);
    wallBase = mix(wallBase, uSignal * 0.28, 0.18 + 0.25 * cloudA);
    vec3 lineCol = mix(uSignal * 0.42, uInk * 0.52, 0.45 + 0.4 * cloudB);
    vec3 wallCol = wallBase * (0.55 + 0.35 * lane) * radialShade;
    wallCol += lineCol * lines * (0.38 + 0.35 * cloudShade) * radialShade;

    // --- Singularity throat (pale milky core with dark cloud wisps) ---
    float coreMask = 1.0 - smoothstep(inner - 0.006, inner + 0.016, r);
    float coreT = clamp(1.0 - r / max(inner, 0.06), 0.0, 1.0);
    float coreMist = vnoise(cs * 2.6 + vec2(coreT * 3.2 + drift * 0.7, -drift * 0.4 + 5.2)) * 0.65
      + vnoise(cs * 5.4 + vec2(coreT * 5.0 - drift * 0.9, drift * 0.6 + 1.8)) * 0.35;
    float coreCloud = vnoise(cs * 6.2 + vec2(coreT * 6.5 - drift * 1.0, drift * 0.5 + 3.6));
    vec3 coreDark = uStoneLight * 1.15 + uSignal * 0.12;
    vec3 coreLight = uInk * 0.56 + uSignal * 0.12;
    vec3 coreCol = mix(
      coreDark,
      coreLight,
      clamp(0.28 + 0.55 * coreMist + 0.2 * coreT - 0.18 * coreCloud, 0.0, 1.0)
    );
    coreCol *= 0.74 + 0.22 * uCoreGlow;

    // Ragged luminous cloud rim at the throat boundary.
    float rimEdge = exp(
      -pow((r - inner - 0.01 - (billow - 0.5) * 0.025) / (0.03 + 0.025 * cloudB), 2.0)
    );
    float rimClouds = smoothstep(0.38, 0.78, cloudB * 0.7 + cloudA * 0.3);
    float rimGlow = rimEdge * (0.25 + 0.75 * rimClouds) * (0.75 + 0.35 * uCoreGlow);
    vec3 rimCol = mix(uInk * 0.72, uSignal * 0.45, 0.25) * 0.72;

    vec3 col = mix(wallCol, coreCol, coreMask);
    col = mix(col, rimCol, clamp(rimGlow * 0.6, 0.0, 0.88));
    col += rimCol * rimGlow * 0.18;
    col *= 0.96 + 0.04 * sin(uTime * 0.4 - r * 9.0);

    float alphaCore = coreMask * (0.92 + 0.06 * coreMist);
    float alphaWall = wallMask * outerFade * (0.42 + 0.38 * lines + 0.28 * lane + 0.22 * cloudA);
    float alpha = max(alphaCore, clamp(alphaWall, 0.0, 0.94));
    alpha = max(alpha, clamp(rimGlow * 0.35, 0.0, 0.5));
    alpha = clamp(alpha * uIntensity, 0.0, 1.0);
    col *= uIntensity;

    gl_FragColor = vec4(col, alpha);
  }
`;

const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBeamIntensity;
  uniform float uBeamWidth;
  uniform vec3 uInk;
  uniform vec3 uSignal;

  varying vec2 vUv;

  ${NOISE_FUNCTIONS}

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float across = p.y / max(uBeamWidth, 0.25);
    float along = p.x;

    float core = exp(-(across * across) / 0.0016);
    float halo = exp(-(across * across) / 0.032) * 0.42;
    float glow = exp(-(across * across) / 0.22) * 0.14;

    float taper = 1.0 - smoothstep(0.66, 0.99, abs(along));
    float grain = 0.86 + 0.24 * vnoise(vec2(along * 14.0, uTime * 0.5));
    float pulse = 0.9 + 0.1 * sin(uTime * 0.7 + along * 2.4);
    float shape = (core * 1.15 + halo + glow) * taper * grain * pulse;

    vec3 col = mix(uSignal, uInk, 0.82);
    float alpha = clamp(shape * uBeamIntensity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createNavierStokesBlowup(
  config: SceneConfig,
  isLowPower: boolean
): NavierStokesBlowupHandle {
  const group = new THREE.Group();
  group.name = 'NavierStokesBlowupGroup';

  const ink = new THREE.Color(config.palette.ink);
  const signal = new THREE.Color(config.palette.signal);
  const stone = new THREE.Color(config.palette.stone);
  const stoneLight = new THREE.Color(config.palette.stoneLight);

  const ringGeo = new THREE.PlaneGeometry(RING_PLANE_SIZE, RING_PLANE_SIZE);
  const ringMat = new THREE.ShaderMaterial({
    vertexShader: RING_VERTEX_SHADER,
    fragmentShader: RING_FRAGMENT_SHADER,
    defines: { OCTAVES: isLowPower ? 2 : 4 },
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: config.skyBlowup.intensity },
      uTurbulence: { value: config.skyBlowup.turbulence },
      uRotation: { value: config.skyBlowup.rotationSpeed },
      uCoreGlow: { value: config.skyBlowup.coreGlow },
      uInk: { value: ink },
      uSignal: { value: signal },
      uStone: { value: stone },
      uStoneLight: { value: stoneLight },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.NormalBlending,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.name = 'ns_blowup_ring';
  ringMesh.renderOrder = -10;
  group.add(ringMesh);

  const beamGeo = new THREE.PlaneGeometry(BEAM_PLANE_WIDTH, BEAM_PLANE_HEIGHT);
  const beamMat = new THREE.ShaderMaterial({
    vertexShader: BEAM_VERTEX_SHADER,
    fragmentShader: BEAM_FRAGMENT_SHADER,
    defines: { OCTAVES: isLowPower ? 2 : 2 },
    uniforms: {
      uTime: { value: 0 },
      uBeamIntensity: { value: config.skyBlowup.beamIntensity },
      uBeamWidth: { value: config.skyBlowup.beamWidth },
      uInk: { value: ink },
      uSignal: { value: signal },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.name = 'ns_blowup_beam';
  beamMesh.position.z = 2.5;
  beamMesh.rotation.z = THREE.MathUtils.degToRad(config.skyBlowup.beamAngle);
  beamMesh.renderOrder = -9;
  group.add(beamMesh);

  let animTime = 0;
  let visibleBlend = 0;

  const applyConfig = (cfg: SceneConfig['skyBlowup'], reducedMotion: boolean) => {
    group.position.set(cfg.positionX, cfg.positionY, cfg.positionZ);
    group.scale.setScalar(Math.max(0.05, cfg.scale));
    ringMat.uniforms.uIntensity.value = cfg.intensity;
    ringMat.uniforms.uTurbulence.value = cfg.turbulence;
    ringMat.uniforms.uRotation.value = reducedMotion ? 0 : cfg.rotationSpeed;
    ringMat.uniforms.uCoreGlow.value = cfg.coreGlow;
    beamMat.uniforms.uBeamIntensity.value = cfg.beamIntensity;
    beamMat.uniforms.uBeamWidth.value = cfg.beamWidth;
    beamMesh.rotation.z = THREE.MathUtils.degToRad(cfg.beamAngle);
  };
  applyConfig(config.skyBlowup, false);

  return {
    group,
    update: (time: number, dt: number, reducedMotion: boolean, presence = 1) => {
      const safeDt = Math.min(Math.max(dt, 0), 0.05);
      if (!reducedMotion) animTime += safeDt;
      // Presence lets every camera keep the sky megastructure alive, with ZENITH at full strength.
      const targetVisibility = Math.min(Math.max(presence, 0), 1);
      visibleBlend += (targetVisibility - visibleBlend) * (reducedMotion ? 1 : 1 - Math.exp(-safeDt * 4.5));
      group.visible = visibleBlend > 0.004;
      const cfg = config.skyBlowup;
      applyConfig(cfg, reducedMotion);
      const fade = visibleBlend;
      ringMat.uniforms.uIntensity.value = cfg.intensity * fade;
      beamMat.uniforms.uBeamIntensity.value = cfg.beamIntensity * fade;
      ringMat.uniforms.uTime.value = animTime;
      beamMat.uniforms.uTime.value = reducedMotion ? 0 : animTime;
    },
    dispose: () => {
      ringGeo.dispose();
      ringMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
    },
  };
}
