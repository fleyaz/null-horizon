import * as THREE from 'three';
import {
  BloomEffect,
  ChromaticAberrationEffect,
  Effect,
  EffectComposer,
  EffectPass,
  RenderPass,
} from 'postprocessing';
import { SceneConfig } from '@/lib/config/sceneConfig';

const FISHEYE_FRAGMENT = /* glsl */ `
  uniform float uStrength;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 centered = uv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    // Corner-normalized restrained barrel distortion
    float k = uStrength;
    vec2 distorted = centered * (1.0 + k * r2) / (1.0 + k * 2.0);
    vec2 sampleUv = distorted * 0.5 + 0.5;
    if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
      outputColor = vec4(0.012, 0.02, 0.031, 1.0);
    } else {
      outputColor = texture2D(inputBuffer, sampleUv);
    }
  }
`;

class RestrainedFisheyeEffect extends Effect {
  constructor(strength = 0.08) {
    super('RestrainedFisheyeEffect', FISHEYE_FRAGMENT, {
      uniforms: new Map([['uStrength', new THREE.Uniform(strength)]]),
    });
  }

  setStrength(value: number) {
    const u = this.uniforms.get('uStrength');
    if (u) u.value = value;
  }
}

export interface PostEffectsHandle {
  render: (dt: number) => void;
  setSize: (width: number, height: number) => void;
  updateConfig: (config: SceneConfig, reducedMotion: boolean) => void;
  dispose: () => void;
}

export function createPostEffects(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  config: SceneConfig,
  isLowPower: boolean
): PostEffectsHandle {
  if (isLowPower) {
    return {
      render: () => {
        renderer.render(scene, camera);
      },
      setSize: (w, h) => {
        renderer.setSize(w, h, false);
      },
      updateConfig: () => {},
      dispose: () => {},
    };
  }

  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: 2,
  });

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloom = new BloomEffect({
    intensity: config.post.bloomIntensity,
    luminanceThreshold: 0.48,
    luminanceSmoothing: 0.35,
    mipmapBlur: true,
    levels: 4,
  });

  const chromatic = new ChromaticAberrationEffect({
    offset: new THREE.Vector2(
      config.post.chromaticAberration,
      config.post.chromaticAberration * 0.6
    ),
    radialModulation: true,
    modulationOffset: 0.35,
  });

  const fisheye = new RestrainedFisheyeEffect(config.post.fisheyeStrength);

  const effectPass = new EffectPass(camera, bloom, chromatic, fisheye);
  composer.addPass(effectPass);

  return {
    render: (dt: number) => {
      composer.render(dt);
    },
    setSize: (w: number, h: number) => {
      composer.setSize(w, h);
    },
    updateConfig: (cfg: SceneConfig, reducedMotion: boolean) => {
      bloom.intensity = cfg.post.bloomIntensity;
      fisheye.setStrength(reducedMotion ? 0 : cfg.post.fisheyeStrength);
      const ca = reducedMotion ? 0 : cfg.post.chromaticAberration;
      chromatic.offset.set(ca, ca * 0.6);
    },
    dispose: () => {
      composer.dispose();
    },
  };
}
