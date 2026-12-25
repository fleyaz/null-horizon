export type CameraPresetId =
  | 'VOID'
  | 'MANDELBROT'
  | 'BIFURCATION'
  | 'ARCHIVE'
  | 'SINGULARITY';

export interface CameraPresetConfig {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  morph: number;
}

export interface SceneConfig {
  palette: {
    bg: string;
    stone: string;
    stoneLight: string;
    ink: string;
    signal: string;
  };
  well: {
    ringCount: number;
    baseRadius: number;
    scaleDecay: number;
    depthStep: number;
    ribCount: number;
    rotationSpeed: number;
  };
  morph: {
    particleCount: number;
    pointSize: number;
    realAxisSpan: number;
    bifurcationHeight: number;
    tetherOpacity: number;
    spiralDustCount: number;
  };
  shards: {
    orbitRadius: number;
    baseHeight: number;
    heightStep: number;
    springStiffness: number;
    springDamping: number;
    hoverTilt: number;
  };
  lighting: {
    ambientIntensity: number;
    shaftIntensity: number;
    shaftRadius: number;
    rimIntensity: number;
    fogDensity: number;
  };
  post: {
    fisheyeStrength: number;
    chromaticAberration: number;
    outlineThickness: number;
    bloomIntensity: number;
  };
  parallax: {
    cameraWeight: number;
    subjectWeight: number;
    damping: number;
  };
  vertigo: {
    zoomSpeed: number;
    periodScale: number;
    spiralTwist: number;
    filamentCount: number;
  };
  cameras: Record<CameraPresetId, CameraPresetConfig>;
}

export const defaultSceneConfig: SceneConfig = {
  palette: {
    bg: '#030508',
    stone: '#161B22',
    stoneLight: '#3B4351',
    ink: '#E6EEF8',
    signal: '#7DD3FC',
  },
  well: {
    ringCount: 7,
    baseRadius: 7.5,
    scaleDecay: 0.78,
    depthStep: 1.85,
    ribCount: 64,
    rotationSpeed: 0.035,
  },
  morph: {
    particleCount: 18000,
    pointSize: 2.2,
    realAxisSpan: 7.2,
    bifurcationHeight: 4.8,
    tetherOpacity: 0.28,
    spiralDustCount: 2400,
  },
  shards: {
    orbitRadius: 3.4,
    baseHeight: 1.35,
    heightStep: 0.35,
    springStiffness: 180,
    springDamping: 18,
    hoverTilt: 0.22,
  },
  lighting: {
    ambientIntensity: 0.28,
    shaftIntensity: 1.35,
    shaftRadius: 3.2,
    rimIntensity: 1.8,
    fogDensity: 0.045,
  },
  post: {
    fisheyeStrength: 0.08,
    chromaticAberration: 0.0014,
    outlineThickness: 1.6,
    bloomIntensity: 0.45,
  },
  parallax: {
    cameraWeight: 0.35,
    subjectWeight: 0.14,
    damping: 4.5,
  },
  vertigo: {
    zoomSpeed: 0.065,
    periodScale: 16.0,
    spiralTwist: 0.45,
    filamentCount: 720,
  },
  cameras: {
    VOID: {
      position: [0, 7.6, 10.2],
      target: [0, -0.6, 0],
      fov: 44,
      morph: 0.35,
    },
    MANDELBROT: {
      position: [0, 12.8, 0.45],
      target: [0, -2.5, 0],
      fov: 42,
      morph: 0.0,
    },
    BIFURCATION: {
      position: [0, 2.2, 9.6],
      target: [0, 1.4, 0],
      fov: 40,
      morph: 1.0,
    },
    ARCHIVE: {
      position: [2.8, 2.6, 5.2],
      target: [0, 1.6, 0],
      fov: 38,
      morph: 0.65,
    },
    SINGULARITY: {
      position: [0, -1.8, 3.2],
      target: [0, -4.2, 0],
      fov: 52,
      morph: 0.85,
    },
  },
};
