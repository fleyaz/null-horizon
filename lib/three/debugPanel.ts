import GUI from 'lil-gui';
import { SceneConfig, defaultSceneConfig } from '@/lib/config/sceneConfig';
import { abyssStore } from '@/lib/state/abyssStore';

export interface DebugPanelHandle {
  dispose: () => void;
}

export function attachDebugPanel(config: SceneConfig): DebugPanelHandle {
  const gui = new GUI({ title: 'ABYSS // ART DIRECTOR', width: 300 });

  const stateProxy = {
    morphOverride: -1,
    copyConfigJson: () => {
      const json = JSON.stringify(config, null, 2);
      navigator.clipboard?.writeText(json).catch(() => {});
    },
    resetDefaults: () => {
      Object.assign(config, structuredClone(defaultSceneConfig));
      gui.controllersRecursive().forEach((c) => c.updateDisplay());
      abyssStore.setMorphOverride(null);
    },
  };

  const actions = gui.addFolder('Director Actions');
  actions.add(stateProxy, 'morphOverride', -1, 1, 0.01).name('uMorph (-1=auto)').onChange((v: number) => {
    abyssStore.setMorphOverride(v < 0 ? null : v);
  });
  actions.add(stateProxy, 'copyConfigJson').name('Copy Config JSON');
  actions.add(stateProxy, 'resetDefaults').name('Reset Defaults');

  const wellFolder = gui.addFolder('Abyss Well');
  wellFolder.add(config.well, 'rotationSpeed', -0.2, 0.2, 0.005);

  const morphFolder = gui.addFolder('Mandelbrot <-> Logistic');
  morphFolder.add(config.morph, 'pointSize', 0.8, 5.0, 0.1);
  morphFolder.add(config.morph, 'tetherOpacity', 0, 1, 0.02);

  const shardFolder = gui.addFolder('Knowledge Shards (Rig)');
  shardFolder.add(config.shards, 'springStiffness', 40, 400, 5);
  shardFolder.add(config.shards, 'springDamping', 4, 40, 1);
  shardFolder.add(config.shards, 'hoverTilt', 0, 0.6, 0.02);
  shardFolder.add(config.shards, 'orbitSpeed', 0, 0.25, 0.005);

  const postFolder = gui.addFolder('Stylized Lens');
  postFolder.add(config.post, 'fisheyeStrength', 0, 0.25, 0.005);
  postFolder.add(config.post, 'chromaticAberration', 0, 0.005, 0.0001);
  postFolder.add(config.post, 'bloomIntensity', 0, 1.5, 0.05);

  const lightFolder = gui.addFolder('Light & Fog');
  lightFolder.add(config.lighting, 'ambientIntensity', 0, 1, 0.02);
  lightFolder.add(config.lighting, 'shaftIntensity', 0, 3, 0.05);
  lightFolder.add(config.lighting, 'rimIntensity', 0, 4, 0.1);
  lightFolder.add(config.lighting, 'fogDensity', 0, 0.12, 0.002);

  const parallaxFolder = gui.addFolder('Spatial Parallax');
  parallaxFolder.add(config.parallax, 'cameraWeight', 0, 1.2, 0.02);
  parallaxFolder.add(config.parallax, 'subjectWeight', 0, 0.5, 0.01);
  parallaxFolder.add(config.parallax, 'damping', 1, 12, 0.2);

  const vertigoFolder = gui.addFolder('Abyss Vertigo');
  vertigoFolder.add(config.vertigo, 'zoomSpeed', 0, 0.3, 0.005);
  vertigoFolder.add(config.vertigo, 'periodScale', 4, 32, 0.5);
  vertigoFolder.add(config.vertigo, 'spiralTwist', 0, 2, 0.01);
  vertigoFolder.add(config.vertigo, 'filamentCount', 200, 1600, 20);

  actions.open();

  return {
    dispose: () => {
      gui.destroy();
    },
  };
}
