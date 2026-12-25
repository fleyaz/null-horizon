import * as THREE from 'three';
import { CameraPresetId, SceneConfig } from '@/lib/config/sceneConfig';
import { ExhibitId } from '@/lib/state/abyssStore';
import { KnowledgeShardsHandle } from './knowledgeShards';

export interface CameraDirectorHandle {
  update: (
    dt: number,
    preset: CameraPresetId,
    activeExhibitId: ExhibitId | null,
    morphOverride: number | null,
    shards: KnowledgeShardsHandle,
    subjectGroup: THREE.Group,
    config: SceneConfig,
    reducedMotion: boolean
  ) => number;
  setPointerNDC: (nx: number, ny: number) => void;
}

export function createCameraDirector(
  camera: THREE.PerspectiveCamera,
  initialConfig: SceneConfig
): CameraDirectorHandle {
  const currentPos = new THREE.Vector3(...initialConfig.cameras.VOID.position);
  const currentTarget = new THREE.Vector3(...initialConfig.cameras.VOID.target);
  let currentFov = initialConfig.cameras.VOID.fov;
  let currentMorph = initialConfig.cameras.VOID.morph;

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const shardWorldPos = new THREE.Vector3();

  // Pointer parallax state
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  camera.position.copy(currentPos);
  camera.lookAt(currentTarget);

  return {
    setPointerNDC: (nx: number, ny: number) => {
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    update: (
      dt,
      preset,
      activeExhibitId,
      morphOverride,
      shards,
      subjectGroup,
      config,
      reducedMotion
    ) => {
      const clampedDt = Math.min(dt, 0.05);
      const presetCfg = config.cameras[preset];

      if (
        preset === 'ARCHIVE' &&
        activeExhibitId &&
        shards.getShardWorldPosition(activeExhibitId, shardWorldPos)
      ) {
        const radial = new THREE.Vector3(shardWorldPos.x, 0, shardWorldPos.z)
          .normalize()
          .multiplyScalar(2.45);
        targetPos.copy(shardWorldPos).add(radial).add(new THREE.Vector3(0, 0.35, 0));
        targetLook.copy(shardWorldPos);
      } else {
        targetPos.set(...presetCfg.position);
        targetLook.set(...presetCfg.target);
      }

      const dampFactor = reducedMotion ? 1 : 1 - Math.exp(-3.4 * clampedDt);
      const parallaxDamp = reducedMotion
        ? 1
        : 1 - Math.exp(-config.parallax.damping * clampedDt);

      smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, pointerX, parallaxDamp);
      smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, pointerY, parallaxDamp);

      currentPos.lerp(targetPos, dampFactor);
      currentTarget.lerp(targetLook, dampFactor);
      currentFov = THREE.MathUtils.lerp(currentFov, presetCfg.fov, dampFactor);

      const targetMorph =
        morphOverride !== null ? morphOverride : presetCfg.morph;
      currentMorph = THREE.MathUtils.lerp(currentMorph, targetMorph, dampFactor);

      // Apply restrained spatial parallax
      const px = reducedMotion ? 0 : smoothPointerX * config.parallax.cameraWeight;
      const py = reducedMotion ? 0 : smoothPointerY * config.parallax.cameraWeight * 0.65;

      camera.position.set(
        currentPos.x + px,
        currentPos.y + py,
        currentPos.z
      );
      camera.lookAt(currentTarget);

      if (Math.abs(camera.fov - currentFov) > 0.02) {
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      // Counter-parallax on the 3D subject group for layered depth
      if (!reducedMotion) {
        subjectGroup.rotation.y = THREE.MathUtils.lerp(
          subjectGroup.rotation.y,
          smoothPointerX * config.parallax.subjectWeight,
          parallaxDamp
        );
        subjectGroup.rotation.x = THREE.MathUtils.lerp(
          subjectGroup.rotation.x,
          -smoothPointerY * config.parallax.subjectWeight * 0.5,
          parallaxDamp
        );
      }

      return currentMorph;
    },
  };
}
