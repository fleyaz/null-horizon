import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';

export interface FractalBackdropHandle {
  group: THREE.Group;
  update: (zoomPhase: number, config: SceneConfig, reducedMotion?: boolean) => void;
  dispose: () => void;
}

// Large radius keeps the horizon only gently curved from the camera's low vantage.
const PLANET_RADIUS = 220;
const PLANET_CENTER_Y = -6.5 - PLANET_RADIUS; // North pole rests at y = -6.5 beneath the abyss well
const HALO_THICKNESS = 0.9;

const FRACTAL_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRACTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uZoomTime;
  uniform float uPeriodScale;
  uniform float uSpiralTwist;
  uniform float uPlanetRadius;
  uniform vec3 uColorBg;
  uniform vec3 uColorInk;
  uniform vec3 uColorSignal;

  varying vec3 vLocalPos;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // Spherical polar coordinates around the planet's north pole. The stereographic
    // radial coordinate keeps the log-periodic field seamless across azimuth and
    // lets it follow the curved horizon instead of a flat Euclidean plane.
    vec2 q = vLocalPos.xz;
    float planar = length(q);
    // Radius-compensated stereographic coordinate: near the pole this reduces to
    // arc distance / 50.4, preserving the original fractal feature scale.
    float r = max(0.039655 * uPlanetRadius * planar / max(uPlanetRadius + vLocalPos.y, 1.0), 0.0001);
    r = min(r, 8.0);
    float theta = atan(q.y, q.x);

    // Conformal log-polar coordinates. The radial coordinate is strictly periodic
    // modulo P = log(uPeriodScale), so scaling r by uPeriodScale maps the field
    // onto itself with no seam or blending.
    float P = log(uPeriodScale);
    float logR = log(r) - uZoomTime;
    theta += uSpiralTwist * logR;
    float phi = 6.28318530718 * logR / P;

    // Periodic complex seed and parameter field built from 2*PI*logR/P harmonics.
    vec2 z = vec2(
      cos(2.0 * theta + phi) * 0.62 + 0.18 * cos(phi),
      sin(3.0 * theta - phi) * 0.62 + 0.18 * sin(2.0 * phi)
    );
    vec2 c = vec2(
      -0.745 + 0.18 * cos(phi - 2.0 * theta) + 0.09 * cos(3.0 * phi + theta),
      0.186 + 0.18 * sin(phi - 2.0 * theta) + 0.09 * sin(2.0 * phi - 3.0 * theta)
    );

    // Iterative complex folding z <- z^2 + c. Because seed and c are periodic in
    // logR with period P, every iteration (and the resulting escape time) is
    // exactly log-periodic: f(r * S, theta) === f(r, theta) for S = uPeriodScale.
    float iter = 0.0;
    vec2 zEscaped = z;
    float r2 = dot(z, z);
    bool escaped = false;
    for (int i = 0; i < 64; i++) {
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      r2 = dot(z, z);
      if (r2 > 64.0) {
        iter = float(i) + 1.0;
        zEscaped = z;
        escaped = true;
        break;
      }
    }

    vec3 col = uColorBg;
    if (escaped) {
      float logZn = 0.5 * log(dot(zEscaped, zEscaped));
      float nu = log(logZn / log(2.0)) / log(2.0);
      float mu = iter + 1.0 - nu;

      // Luminous filigree along the escape boundary (cold silver + signal cyan).
      float band = smoothstep(2.0, 26.0, mu);
      float ridge = pow(0.5 + 0.5 * cos(mu * 0.52), 2.5);
      float hair = smoothstep(0.45, 0.98, ridge);
      col = mix(uColorBg, uColorSignal * 0.55, band * 0.72);
      col = mix(col, uColorInk * 0.85, hair * band * 0.75);
      col += uColorSignal * pow(band, 3.0) * 0.22;
    }

    // Abyssal radial vignette: keep the well zone clear and let the far crust sink
    // into darkness so the luminous filigree and limb glow carry the silhouette.
    float vig = 1.0 - smoothstep(0.14, 0.75, r);
    col *= mix(0.22, 1.0, vig);

    // Cool atmospheric limb glow along the planetary horizon silhouette.
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float haze = pow(1.0 - ndv, 5.0);
    float fresnel = pow(1.0 - ndv, 6.0);
    vec3 limbColor = mix(uColorSignal, uColorInk, 0.35);
    col = mix(col, limbColor * 0.35, haze * 0.22);
    col += limbColor * fresnel * 0.9;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorSignal;
  uniform vec3 uColorInk;

  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float rim = clamp(1.0 + dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
    float glow = pow(rim, 6.0);
    vec3 col = mix(uColorSignal, uColorInk, 0.35);
    gl_FragColor = vec4(col, glow * 0.4);
  }
`;

export function createFractalBackdrop(config: SceneConfig): FractalBackdropHandle {
  const group = new THREE.Group();
  group.name = 'FractalBackdropGroup';

  const planetGeo = new THREE.SphereGeometry(PLANET_RADIUS, 96, 64);
  const material = new THREE.ShaderMaterial({
    vertexShader: FRACTAL_VERTEX_SHADER,
    fragmentShader: FRACTAL_FRAGMENT_SHADER,
    uniforms: {
      uZoomTime: { value: 0 },
      uPeriodScale: { value: config.vertigo.periodScale },
      uSpiralTwist: { value: config.vertigo.spiralTwist },
      uPlanetRadius: { value: PLANET_RADIUS },
      uColorBg: { value: new THREE.Color(config.palette.bg) },
      uColorInk: { value: new THREE.Color(config.palette.ink) },
      uColorSignal: { value: new THREE.Color(config.palette.signal) },
    },
    depthWrite: true,
    side: THREE.FrontSide,
  });

  const mesh = new THREE.Mesh(planetGeo, material);
  mesh.name = 'fractal_abyss_planet';
  mesh.position.set(0, PLANET_CENTER_Y, 0);
  group.add(mesh);

  // Thin atmospheric shell spilling a cold limb glow just past the silhouette
  const haloGeo = new THREE.SphereGeometry(PLANET_RADIUS + HALO_THICKNESS, 96, 64);
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: HALO_VERTEX_SHADER,
    fragmentShader: HALO_FRAGMENT_SHADER,
    uniforms: {
      uColorSignal: { value: new THREE.Color(config.palette.signal) },
      uColorInk: { value: new THREE.Color(config.palette.ink) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.name = 'fractal_abyss_limb_halo';
  halo.position.set(0, PLANET_CENTER_Y, 0);
  group.add(halo);

  return {
    group,
    update: (zoomPhase: number, cfg: SceneConfig, reducedMotion = false) => {
      const period = Math.log(Math.max(cfg.vertigo.periodScale, 1.001));
      material.uniforms.uZoomTime.value = zoomPhase * period;
      material.uniforms.uPeriodScale.value = cfg.vertigo.periodScale;
      material.uniforms.uSpiralTwist.value = reducedMotion ? 0 : cfg.vertigo.spiralTwist;
    },
    dispose: () => {
      planetGeo.dispose();
      material.dispose();
      haloGeo.dispose();
      haloMat.dispose();
    },
  };
}
