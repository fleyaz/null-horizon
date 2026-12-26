export type CameraPresetId =
  | 'VOID'
  | 'MANDELBROT'
  | 'BIFURCATION'
  | 'ARCHIVE'
  | 'SINGULARITY'
  | 'ZENITH';

export interface CameraPresetConfig {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number; // degrees; positive tilts the framing clockwise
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
    orbitSpeed: number;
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
  audio: {
    masterVolume: number;
    subGain: number;
    windGain: number;
    carrierGain: number;
    shimmerGain: number;
    radiationRate: number;
    radiationGain: number;
    radiationMicroGain: number;
    radiationBurstiness: number;
    reverbMix: number;
    scrollSensitivity: number;
    viewFxMix: number;
    transitionGain: number;
  };
  skyBlowup: {
    positionX: number;
    positionY: number;
    positionZ: number;
    scale: number;
    intensity: number;
    turbulence: number;
    rotationSpeed: number;
    coreGlow: number;
    beamIntensity: number;
    beamAngle: number;
    beamWidth: number;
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
    orbitSpeed: 0.07,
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
  // AB-hybrid space-electronic ambience: Deep Void sub bed + Ionized Field carrier/crackle.
  audio: {
    masterVolume: 0.6,
    subGain: 1,
    windGain: 1,
    carrierGain: 1,
    shimmerGain: 1,
    radiationRate: 3.8,
    radiationGain: 1,
    radiationMicroGain: 1,
    radiationBurstiness: 0.6,
    reverbMix: 0.53,
    scrollSensitivity: 1,
    viewFxMix: 1,
    transitionGain: 1,
  },
  // First-version sky phenomenon (annular vortex tunnel + diagonal beam),
  // oversized/cropped so only a megastructure arc enters the ZENITH frame.
  skyBlowup: {
    positionX: 40,
    positionY: 80.5,
    positionZ: -180,
    scale: 2.4,
    intensity: 1.5,
    turbulence: 0,
    rotationSpeed: 1,
    coreGlow: 1,
    beamIntensity: 1,
    beamAngle: 38,
    beamWidth: 1.05,
  },
  cameras: {
    VOID: {
      // Slightly raised target and gentler negative roll lower the upper-right
      // stele/horizon so it no longer crowds the top edge and nav.
      position: [-4.6, 4.8, 11.6],
      target: [-3.2, -4.1, -0.6],
      fov: 54,
      roll: -2.0,
      morph: 0.35,
    },
    MANDELBROT: {
      // On the central vertical axis looking straight down the well: symmetric,
      // unrolled top-down Mandelbrot view (tiny z offset keeps lookAt well-defined).
      position: [0, 13.4, 0.02],
      target: [0, -2.8, 0],
      fov: 62,
      roll: 0,
      morph: 0.0,
    },
    BIFURCATION: {
      // Viewed across from the opposite side, looking rightward so the sky
      // megastructure sits on the left while the bifurcation tree/steles hold
      // the centre-right of the frame.
      position: [-8.5, 1.8, 11.5],
      target: [-1.95, 1.7, 0.16],
      fov: 32,
      roll: 4,
      morph: 1.0,
    },
    ARCHIVE: {
      position: [3.8, 2.9, 5.8],
      target: [0, 1.6, 0],
      fov: 34,
      roll: -3,
      morph: 0.65,
    },
    SINGULARITY: {
      position: [0.3, -2.8, 3.6],
      target: [0, -8.5, 0.5],
      fov: 74,
      roll: 20,
      morph: 0.85,
    },
    // CAM_06: close megastructure over our own planet (No Man's Sky-like).
    // Camera stays low on the planet; looking slightly down raises the local
    // horizon to the lower golden third while the oversized sky ring is cropped
    // off-frame upper-right and the beam enters near the upper golden point.
    ZENITH: {
      position: [0, 3, 10],
      target: [-12.15, -10.05, -88.8],
      fov: 50,
      roll: 0,
      morph: 0.2,
    },
  },
};
