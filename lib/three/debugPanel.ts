import GUI, { type Controller } from 'lil-gui';
import {
  CameraPresetId,
  SceneConfig,
  defaultSceneConfig,
} from '@/lib/config/sceneConfig';
import { abyssStore } from '@/lib/state/abyssStore';
import {
  applyConfigOverrides,
  purgeLegacyConfigStorage,
} from './debugPersistence';

export interface DebugPanelHandle {
  dispose: () => void;
}

const CAMERA_PRESETS: CameraPresetId[] = [
  'VOID',
  'MANDELBROT',
  'BIFURCATION',
  'ARCHIVE',
  'SINGULARITY',
  'ZENITH',
];

interface CameraProxy {
  posX: number;
  posY: number;
  posZ: number;
  tgtX: number;
  tgtY: number;
  tgtZ: number;
  fov: number;
  roll: number;
  morph: number;
}

export function attachDebugPanel(config: SceneConfig): DebugPanelHandle {
  const gui = new GUI({ title: 'ABYSS // ART DIRECTOR', width: 320 });
  const defaults = structuredClone(defaultSceneConfig);
  const cameraProxies = {} as Record<CameraPresetId, CameraProxy>;

  const attachResetButton = (ctrl: Controller, label: string, onReset: () => void) => {
    const widget = ctrl.domElement.querySelector('.lil-widget');
    if (!widget) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'abyss-debug-reset';
    btn.textContent = '↺';
    btn.title = `Reset ${label} to default`;
    btn.setAttribute('aria-label', `Reset ${label} to default`);
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      onReset();
    });
    widget.appendChild(btn);
  };

  const addSlider = <T extends object>(
    folder: GUI,
    target: T,
    key: keyof T & string,
    defaultValue: number,
    min: number,
    max: number,
    step: number,
    label?: string,
    apply?: (value: number) => void
  ): Controller => {
    const ctrl = folder.add(target, key, min, max, step);
    const name = label ?? key;
    if (label) ctrl.name(label);
    ctrl.onChange((value: number) => {
      apply?.(value);
    });
    attachResetButton(ctrl, name, () => {
      (target as Record<string, number>)[key] = defaultValue;
      apply?.(defaultValue);
      ctrl.updateDisplay();
    });
    return ctrl;
  };

  const syncCameraProxy = (id: CameraPresetId) => {
    const cam = config.cameras[id];
    const proxy = cameraProxies[id];
    if (!proxy) return;
    proxy.posX = cam.position[0];
    proxy.posY = cam.position[1];
    proxy.posZ = cam.position[2];
    proxy.tgtX = cam.target[0];
    proxy.tgtY = cam.target[1];
    proxy.tgtZ = cam.target[2];
    proxy.fov = cam.fov;
    proxy.roll = cam.roll;
    proxy.morph = cam.morph;
  };

  const morphProxy = { morphOverride: -1 };

  let copyCtrl: Controller | null = null;
  let copyFeedbackTimer: number | null = null;

  const stateProxy = {
    copyConfigJson: () => {
      const json = JSON.stringify(config, null, 2);
      navigator.clipboard?.writeText(json).catch(() => {});
      console.log(
        '[debug] Copied working config JSON. Paste it to Claude to update lib/config/sceneConfig.ts defaults.\n' +
          json
      );
      if (copyFeedbackTimer !== null) window.clearTimeout(copyFeedbackTimer);
      copyCtrl?.name('COPIED — GIVE JSON TO CLAUDE');
      copyFeedbackTimer = window.setTimeout(() => {
        copyCtrl?.name('Copy Config JSON');
        copyFeedbackTimer = null;
      }, 2400);
    },
    resetDefaults: () => {
      applyConfigOverrides(config, structuredClone(defaultSceneConfig));
      purgeLegacyConfigStorage();
      for (const id of CAMERA_PRESETS) syncCameraProxy(id);
      morphProxy.morphOverride = -1;
      abyssStore.setMorphOverride(null);
      gui.controllersRecursive().forEach((c) => c.updateDisplay());
    },
  };

  const actions = gui.addFolder('Director Actions');
  copyCtrl = actions.add(stateProxy, 'copyConfigJson').name('Copy Config JSON');
  copyCtrl.domElement.title =
    'Copy current working config JSON and give it to Claude to write into sceneConfig.ts';
  const morphCtrl = actions.add(morphProxy, 'morphOverride', -1, 1, 0.01).name('uMorph (-1=auto)');
  morphCtrl.onChange((v: number) => {
    abyssStore.setMorphOverride(v < 0 ? null : v);
  });
  attachResetButton(morphCtrl, 'uMorph', () => {
    morphProxy.morphOverride = -1;
    abyssStore.setMorphOverride(null);
    morphCtrl.updateDisplay();
  });
  actions.add(stateProxy, 'resetDefaults').name('Reset Defaults');

  const camerasFolder = gui.addFolder('Cameras');
  for (const id of CAMERA_PRESETS) {
    const cam = config.cameras[id];
    const camDefaults = defaults.cameras[id];
    const proxy: CameraProxy = {
      posX: cam.position[0],
      posY: cam.position[1],
      posZ: cam.position[2],
      tgtX: cam.target[0],
      tgtY: cam.target[1],
      tgtZ: cam.target[2],
      fov: cam.fov,
      roll: cam.roll,
      morph: cam.morph,
    };
    cameraProxies[id] = proxy;
    const folder = camerasFolder.addFolder(id);

    addSlider(folder, proxy, 'posX', camDefaults.position[0], -25, 25, 0.05, 'pos.x', (v) => {
      cam.position[0] = v;
    });
    addSlider(folder, proxy, 'posY', camDefaults.position[1], -25, 25, 0.05, 'pos.y', (v) => {
      cam.position[1] = v;
    });
    addSlider(folder, proxy, 'posZ', camDefaults.position[2], -25, 25, 0.05, 'pos.z', (v) => {
      cam.position[2] = v;
    });
    // Pad each target range around its default so far-away look targets
    // (e.g. ZENITH's z = -88.8) stay inside the slider range and match reality.
    const tgtRange = (value: number): [number, number] => [
      Math.min(-15, value - 20),
      Math.max(15, value + 20),
    ];
    const [tgtXMin, tgtXMax] = tgtRange(camDefaults.target[0]);
    const [tgtYMin, tgtYMax] = tgtRange(camDefaults.target[1]);
    const [tgtZMin, tgtZMax] = tgtRange(camDefaults.target[2]);
    addSlider(folder, proxy, 'tgtX', camDefaults.target[0], tgtXMin, tgtXMax, 0.05, 'target.x', (v) => {
      cam.target[0] = v;
    });
    addSlider(folder, proxy, 'tgtY', camDefaults.target[1], tgtYMin, tgtYMax, 0.05, 'target.y', (v) => {
      cam.target[1] = v;
    });
    addSlider(folder, proxy, 'tgtZ', camDefaults.target[2], tgtZMin, tgtZMax, 0.05, 'target.z', (v) => {
      cam.target[2] = v;
    });
    addSlider(folder, proxy, 'fov', camDefaults.fov, 15, 110, 0.5, 'fov', (v) => {
      cam.fov = v;
    });
    addSlider(folder, proxy, 'roll', camDefaults.roll, -60, 60, 0.5, 'roll', (v) => {
      cam.roll = v;
    });
    addSlider(folder, proxy, 'morph', camDefaults.morph, 0, 1, 0.01, 'morph', (v) => {
      cam.morph = v;
    });
  }

  const shardFolder = gui.addFolder('Knowledge Shards (Rig)');
  addSlider(shardFolder, config.shards, 'orbitRadius', defaults.shards.orbitRadius, 1.5, 6, 0.05);
  addSlider(shardFolder, config.shards, 'baseHeight', defaults.shards.baseHeight, -2, 4, 0.05);
  addSlider(shardFolder, config.shards, 'heightStep', defaults.shards.heightStep, 0, 1, 0.01);
  addSlider(shardFolder, config.shards, 'springStiffness', defaults.shards.springStiffness, 40, 400, 5);
  addSlider(shardFolder, config.shards, 'springDamping', defaults.shards.springDamping, 4, 40, 1);
  addSlider(shardFolder, config.shards, 'hoverTilt', defaults.shards.hoverTilt, 0, 0.6, 0.02);
  addSlider(shardFolder, config.shards, 'orbitSpeed', defaults.shards.orbitSpeed, 0, 0.25, 0.005);

  const wellFolder = gui.addFolder('Abyss Well');
  addSlider(wellFolder, config.well, 'baseRadius', defaults.well.baseRadius, 3, 12, 0.05);
  addSlider(wellFolder, config.well, 'scaleDecay', defaults.well.scaleDecay, 0.5, 0.95, 0.005);
  addSlider(wellFolder, config.well, 'depthStep', defaults.well.depthStep, 0.5, 4, 0.05);
  addSlider(wellFolder, config.well, 'rotationSpeed', defaults.well.rotationSpeed, -0.2, 0.2, 0.005);

  const morphFolder = gui.addFolder('Mandelbrot <-> Logistic');
  addSlider(morphFolder, config.morph, 'pointSize', defaults.morph.pointSize, 0.8, 5.0, 0.1);
  addSlider(morphFolder, config.morph, 'tetherOpacity', defaults.morph.tetherOpacity, 0, 1, 0.02);

  const postFolder = gui.addFolder('Stylized Lens');
  addSlider(postFolder, config.post, 'fisheyeStrength', defaults.post.fisheyeStrength, 0, 0.25, 0.005);
  addSlider(postFolder, config.post, 'chromaticAberration', defaults.post.chromaticAberration, 0, 0.005, 0.0001);
  addSlider(postFolder, config.post, 'bloomIntensity', defaults.post.bloomIntensity, 0, 1.5, 0.05);

  const lightFolder = gui.addFolder('Light & Fog');
  addSlider(lightFolder, config.lighting, 'ambientIntensity', defaults.lighting.ambientIntensity, 0, 1, 0.02);
  addSlider(lightFolder, config.lighting, 'shaftIntensity', defaults.lighting.shaftIntensity, 0, 3, 0.05);
  addSlider(lightFolder, config.lighting, 'rimIntensity', defaults.lighting.rimIntensity, 0, 4, 0.1);
  addSlider(lightFolder, config.lighting, 'fogDensity', defaults.lighting.fogDensity, 0, 0.12, 0.002);

  const parallaxFolder = gui.addFolder('Spatial Parallax');
  addSlider(parallaxFolder, config.parallax, 'cameraWeight', defaults.parallax.cameraWeight, 0, 1.2, 0.02);
  addSlider(parallaxFolder, config.parallax, 'subjectWeight', defaults.parallax.subjectWeight, 0, 0.5, 0.01);
  addSlider(parallaxFolder, config.parallax, 'damping', defaults.parallax.damping, 1, 12, 0.2);

  const vertigoFolder = gui.addFolder('Abyss Vertigo');
  addSlider(vertigoFolder, config.vertigo, 'zoomSpeed', defaults.vertigo.zoomSpeed, 0, 0.3, 0.005);
  addSlider(vertigoFolder, config.vertigo, 'periodScale', defaults.vertigo.periodScale, 4, 32, 0.5);
  addSlider(vertigoFolder, config.vertigo, 'spiralTwist', defaults.vertigo.spiralTwist, 0, 2, 0.01);

  const audioFolder = gui.addFolder('Ambient Audio (AB Hybrid)');
  addSlider(audioFolder, config.audio, 'masterVolume', defaults.audio.masterVolume, 0, 1, 0.01);
  addSlider(audioFolder, config.audio, 'subGain', defaults.audio.subGain, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'windGain', defaults.audio.windGain, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'carrierGain', defaults.audio.carrierGain, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'shimmerGain', defaults.audio.shimmerGain, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'radiationRate', defaults.audio.radiationRate, 0, 12, 0.1);
  addSlider(audioFolder, config.audio, 'radiationGain', defaults.audio.radiationGain, 0, 1.5, 0.01);
  addSlider(audioFolder, config.audio, 'radiationMicroGain', defaults.audio.radiationMicroGain, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'radiationBurstiness', defaults.audio.radiationBurstiness, 0, 1, 0.01);
  addSlider(audioFolder, config.audio, 'reverbMix', defaults.audio.reverbMix, 0, 1, 0.01);
  addSlider(audioFolder, config.audio, 'scrollSensitivity', defaults.audio.scrollSensitivity, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'viewFxMix', defaults.audio.viewFxMix, 0, 2, 0.01);
  addSlider(audioFolder, config.audio, 'transitionGain', defaults.audio.transitionGain, 0, 2, 0.01);

  const skyFolder = gui.addFolder('NS Sky Blow-up');
  addSlider(skyFolder, config.skyBlowup, 'positionX', defaults.skyBlowup.positionX, -40, 90, 0.5);
  addSlider(skyFolder, config.skyBlowup, 'positionY', defaults.skyBlowup.positionY, -40, 130, 0.5);
  addSlider(skyFolder, config.skyBlowup, 'positionZ', defaults.skyBlowup.positionZ, -340, -100, 1);
  addSlider(skyFolder, config.skyBlowup, 'scale', defaults.skyBlowup.scale, 0.5, 3.2, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'intensity', defaults.skyBlowup.intensity, 0, 2, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'turbulence', defaults.skyBlowup.turbulence, 0, 2, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'rotationSpeed', defaults.skyBlowup.rotationSpeed, 0, 3, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'coreGlow', defaults.skyBlowup.coreGlow, 0, 2, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'beamIntensity', defaults.skyBlowup.beamIntensity, 0, 2, 0.01);
  addSlider(skyFolder, config.skyBlowup, 'beamAngle', defaults.skyBlowup.beamAngle, -90, 90, 0.5);
  addSlider(skyFolder, config.skyBlowup, 'beamWidth', defaults.skyBlowup.beamWidth, 0.4, 2.5, 0.01);

  actions.open();
  camerasFolder.open();
  shardFolder.open();

  return {
    dispose: () => {
      if (copyFeedbackTimer !== null) window.clearTimeout(copyFeedbackTimer);
      gui.destroy();
    },
  };
}
