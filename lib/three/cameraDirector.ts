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
  isTransitioning: () => boolean;
}

// Scene pivot that camera moves arc around when switching presets.
const PIVOT = new THREE.Vector3(0, 0.6, 0);
// Reference aspect used to preserve horizontal framing on narrow viewports.
const REFERENCE_ASPECT = 16 / 9;
// Critically damped smoothing time (seconds): slow start, quick middle, soft settle.
const SMOOTH_TIME = 0.5;
// ARCHIVE anchor in the stele's local frame (local +Z = engraved face normal,
// local +X = tangent for the right-third composition, local +Y = up).
// Negative offset puts the camera to the right of the stele axis, so the focused
// stele sits on the left third while the exhibit text panel occupies the right.
const ARCHIVE_TANGENT_OFFSET = -0.8;
const ARCHIVE_LOCKED_CAMERA_LOCAL = new THREE.Vector3(
  -ARCHIVE_TANGENT_OFFSET,
  0.35,
  3.05
);
const ARCHIVE_LOCKED_LOOK_LOCAL = new THREE.Vector3(-ARCHIVE_TANGENT_OFFSET, 0, 0);

class DampedChannel {
  value: number;
  velocity = 0;

  constructor(value: number) {
    this.value = value;
  }

  step(target: number, dt: number, immediate: boolean): void {
    if (immediate || dt <= 0) {
      this.value = immediate ? target : this.value;
      if (immediate) this.velocity = 0;
      return;
    }
    const omega = 2 / SMOOTH_TIME;
    const x = omega * dt;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = this.value - target;
    const temp = (this.velocity + omega * change) * dt;
    this.velocity = (this.velocity - omega * temp) * exp;
    this.value = target + (change + temp) * exp;
  }
}

function shortestAngleDelta(from: number, to: number): number {
  const twoPi = Math.PI * 2;
  let diff = (to - from) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  if (diff < -Math.PI) diff += twoPi;
  return diff;
}

function dirFromYawPitch(yaw: number, pitch: number, out: THREE.Vector3): THREE.Vector3 {
  const cosPitch = Math.cos(pitch);
  out.set(Math.sin(yaw) * cosPitch, Math.sin(pitch), -Math.cos(yaw) * cosPitch);
  return out;
}

function effectiveFov(baseFov: number, aspect: number): number {
  const safeAspect = Math.max(aspect, 0.1);
  if (safeAspect >= REFERENCE_ASPECT) return baseFov;
  const halfTan = Math.tan(THREE.MathUtils.degToRad(baseFov * 0.5));
  return THREE.MathUtils.radToDeg(
    2 * Math.atan((halfTan * REFERENCE_ASPECT) / safeAspect)
  );
}

export function createCameraDirector(
  camera: THREE.PerspectiveCamera,
  initialConfig: SceneConfig
): CameraDirectorHandle {
  const initialCfg = initialConfig.cameras.VOID;

  const initialPos = new THREE.Vector3(...initialCfg.position);
  const initialTarget = new THREE.Vector3(...initialCfg.target);
  const initialDir = initialTarget.clone().sub(initialPos).normalize();
  const initialRelX = initialPos.x - PIVOT.x;
  const initialRelY = initialPos.y - PIVOT.y;
  const initialRelZ = initialPos.z - PIVOT.z;
  const initialRadius = Math.max(0.001, Math.hypot(initialRelX, initialRelY, initialRelZ));

  const channels = {
    radius: new DampedChannel(initialRadius),
    yaw: new DampedChannel(Math.atan2(initialRelX, initialRelZ)),
    polar: new DampedChannel(
      Math.acos(THREE.MathUtils.clamp(initialRelY / initialRadius, -1, 1))
    ),
    lookYaw: new DampedChannel(Math.atan2(initialDir.x, -initialDir.z)),
    lookPitch: new DampedChannel(
      Math.asin(THREE.MathUtils.clamp(initialDir.y, -1, 1))
    ),
    lookDist: new DampedChannel(Math.max(initialPos.distanceTo(initialTarget), 2)),
    fov: new DampedChannel(initialCfg.fov),
    roll: new DampedChannel(initialCfg.roll ?? 0),
  };

  const currentPos = new THREE.Vector3().copy(initialPos);
  const currentDir = new THREE.Vector3().copy(initialDir);
  const currentTarget = new THREE.Vector3().copy(initialTarget);
  let currentMorph = initialCfg.morph;

  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const desiredDir = new THREE.Vector3();
  const shardWorldPos = new THREE.Vector3();
  const shardWorldQuat = new THREE.Quaternion();
  const finalPos = new THREE.Vector3().copy(initialPos);
  const finalLook = new THREE.Vector3(...initialCfg.target);

  let transitioning = false;
  let lockBlend = 0;
  let lockExhibitId: ExhibitId | null = null;

  const syncChannelsToPose = (pos: THREE.Vector3, look: THREE.Vector3) => {
    const rx = pos.x - PIVOT.x;
    const ry = pos.y - PIVOT.y;
    const rz = pos.z - PIVOT.z;
    const radius = Math.max(0.001, Math.hypot(rx, ry, rz));
    channels.radius.value = radius;
    channels.radius.velocity = 0;
    channels.yaw.value = Math.atan2(rx, rz);
    channels.yaw.velocity = 0;
    channels.polar.value = Math.acos(THREE.MathUtils.clamp(ry / radius, -1, 1));
    channels.polar.velocity = 0;
    const dx = look.x - pos.x;
    const dy = look.y - pos.y;
    const dz = look.z - pos.z;
    const dist = Math.max(Math.hypot(dx, dy, dz), 0.001);
    channels.lookYaw.value = Math.atan2(dx, -dz);
    channels.lookYaw.velocity = 0;
    channels.lookPitch.value = Math.asin(THREE.MathUtils.clamp(dy / dist, -1, 1));
    channels.lookPitch.velocity = 0;
    channels.lookDist.value = Math.max(dist, 2);
    channels.lookDist.velocity = 0;
  };

  // Pointer parallax state
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  camera.position.copy(currentPos);
  camera.lookAt(currentTarget);
  if (channels.roll.value !== 0) {
    camera.rotateZ(THREE.MathUtils.degToRad(channels.roll.value));
  }

  return {
    setPointerNDC: (nx: number, ny: number) => {
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    },
    isTransitioning: () => transitioning,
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
      const immediate = reducedMotion;

      // Update pointer parallax and subject rotation first so the stele-relative
      // focus frame below reads the same transform that will be rendered.
      // MANDELBROT sits on the central axis and must stay locked against pointer
      // movement; other presets keep layered parallax.
      const parallaxTargetX = preset === 'MANDELBROT' ? 0 : pointerX;
      const parallaxTargetY = preset === 'MANDELBROT' ? 0 : pointerY;
      const parallaxDamp = reducedMotion
        ? 1
        : 1 - Math.exp(-config.parallax.damping * clampedDt);

      smoothPointerX = THREE.MathUtils.lerp(smoothPointerX, parallaxTargetX, parallaxDamp);
      smoothPointerY = THREE.MathUtils.lerp(smoothPointerY, parallaxTargetY, parallaxDamp);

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

      const isArchiveFocus =
        preset === 'ARCHIVE' &&
        !!activeExhibitId &&
        shards.getShardFocusFrame(activeExhibitId, shardWorldPos, shardWorldQuat);

      if (isArchiveFocus) {
        targetPos
          .copy(ARCHIVE_LOCKED_CAMERA_LOCAL)
          .applyQuaternion(shardWorldQuat)
          .add(shardWorldPos);
        targetLook
          .copy(ARCHIVE_LOCKED_LOOK_LOCAL)
          .applyQuaternion(shardWorldQuat)
          .add(shardWorldPos);
      } else {
        targetPos.set(...presetCfg.position);
        targetLook.set(...presetCfg.target);
      }

      // On leaving the locked stele frame or switching exhibits, continue from the
      // last rigid pose so the damped transition starts without a jump.
      if (!isArchiveFocus || activeExhibitId !== lockExhibitId) {
        if (lockBlend > 0.001) {
          syncChannelsToPose(finalPos, finalLook);
        }
        lockBlend = 0;
        lockExhibitId = isArchiveFocus ? activeExhibitId : null;
      }

      // Damp camera position in spherical coordinates around the pivot so preset
      // switches travel along an arc rather than a straight Cartesian line.
      const relX = targetPos.x - PIVOT.x;
      const relY = targetPos.y - PIVOT.y;
      const relZ = targetPos.z - PIVOT.z;
      const desiredRadius = Math.max(0.001, Math.hypot(relX, relY, relZ));
      const desiredPolar = Math.acos(
        THREE.MathUtils.clamp(relY / desiredRadius, -1, 1)
      );
      const rawYaw = Math.atan2(relX, relZ);

      channels.radius.step(desiredRadius, clampedDt, immediate);
      const targetYaw = immediate
        ? rawYaw
        : channels.yaw.value + shortestAngleDelta(channels.yaw.value, rawYaw);
      channels.yaw.step(targetYaw, clampedDt, immediate);
      channels.polar.step(desiredPolar, clampedDt, immediate);

      // Damp the view direction as angles (yaw/pitch), not raw Cartesian target
      // coordinates: target distances vary from ~5 to ~100 units between presets,
      // and Cartesian damping would produce a large angular whip at transition start.
      desiredDir.copy(targetLook).sub(targetPos);
      const desiredDist = Math.max(desiredDir.length(), 0.001);
      desiredDir.multiplyScalar(1 / desiredDist);
      const desiredLookYaw = Math.atan2(desiredDir.x, -desiredDir.z);
      const desiredLookPitch = Math.asin(
        THREE.MathUtils.clamp(desiredDir.y, -1, 1)
      );
      const targetLookYaw = immediate
        ? desiredLookYaw
        : channels.lookYaw.value +
          shortestAngleDelta(channels.lookYaw.value, desiredLookYaw);
      channels.lookYaw.step(targetLookYaw, clampedDt, immediate);
      channels.lookPitch.step(desiredLookPitch, clampedDt, immediate);
      channels.lookDist.step(desiredDist, clampedDt, immediate);

      const desiredFov = effectiveFov(presetCfg.fov, camera.aspect);
      const desiredRoll = presetCfg.roll ?? 0;
      channels.fov.step(desiredFov, clampedDt, immediate);
      channels.roll.step(desiredRoll, clampedDt, immediate);

      const sinPolar = Math.sin(channels.polar.value);
      currentPos.set(
        PIVOT.x + channels.radius.value * sinPolar * Math.sin(channels.yaw.value),
        PIVOT.y + channels.radius.value * Math.cos(channels.polar.value),
        PIVOT.z + channels.radius.value * sinPolar * Math.cos(channels.yaw.value)
      );
      dirFromYawPitch(channels.lookYaw.value, channels.lookPitch.value, currentDir);
      currentTarget
        .copy(currentPos)
        .addScaledVector(currentDir, Math.max(channels.lookDist.value, 2));

      const posError = currentPos.distanceTo(targetPos);
      const lookAngleError = currentDir.angleTo(desiredDir);

      // Stele-relative rigid lock: once the damped transition is close to the
      // orbiting stele anchor, blend to the exact local-frame pose so the stele
      // stays perfectly fixed in view while it revolves and self-rotates.
      if (isArchiveFocus) {
        if (lockBlend < 0.999) {
          if (immediate) {
            lockBlend = 1;
          } else if (posError < 1.0 && lookAngleError < 0.22) {
            lockBlend = Math.min(1, lockBlend + clampedDt * 3);
          } else {
            lockBlend = Math.max(0, lockBlend - clampedDt * 3);
          }
        }
      } else {
        lockBlend = 0;
      }

      finalPos.copy(currentPos);
      finalLook.copy(currentTarget);
      if (lockBlend > 0) {
        finalPos.lerp(targetPos, lockBlend);
        finalLook.lerp(targetLook, lockBlend);
      }

      transitioning =
        !immediate &&
        lockBlend < 0.99 &&
        (posError > 0.45 ||
          lookAngleError > 0.012 ||
          Math.abs(channels.fov.value - desiredFov) > 0.6 ||
          Math.abs(channels.roll.value - desiredRoll) > 0.6);

      const targetMorph = morphOverride !== null ? morphOverride : presetCfg.morph;
      const morphDamp = reducedMotion ? 1 : 1 - Math.exp(-3.4 * clampedDt);
      currentMorph = THREE.MathUtils.lerp(currentMorph, targetMorph, morphDamp);

      // Apply restrained spatial parallax
      const px = reducedMotion ? 0 : smoothPointerX * config.parallax.cameraWeight;
      const py = reducedMotion
        ? 0
        : smoothPointerY * config.parallax.cameraWeight * 0.65;

      camera.position.set(
        finalPos.x + px,
        finalPos.y + py,
        finalPos.z
      );
      camera.lookAt(finalLook);
      camera.rotateZ(THREE.MathUtils.degToRad(channels.roll.value));

      if (Math.abs(camera.fov - channels.fov.value) > 0.02) {
        camera.fov = channels.fov.value;
        camera.updateProjectionMatrix();
      }

      return currentMorph;
    },
  };
}
