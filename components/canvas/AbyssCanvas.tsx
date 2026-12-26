'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CameraPresetId, defaultSceneConfig, SceneConfig } from '@/lib/config/sceneConfig';
import { abyssStore, ExhibitId } from '@/lib/state/abyssStore';
import { createAbyssWell } from '@/lib/three/abyssWell';
import { createFractalBackdrop } from '@/lib/three/fractalBackdrop';
import { createDistantCosmos } from '@/lib/three/distantCosmos';
import { createNavierStokesBlowup } from '@/lib/three/navierStokesBlowup';
import { createMorphManifold } from '@/lib/three/morphManifold';
import { createKnowledgeShards } from '@/lib/three/knowledgeShards';
import { createAtmosphere } from '@/lib/three/atmosphere';
import { createCameraDirector } from '@/lib/three/cameraDirector';
import { createPostEffects } from '@/lib/three/postEffects';
import { purgeLegacyConfigStorage } from '@/lib/three/debugPersistence';
import { abyssAudio } from '@/lib/audio/abyssAudio';

export default function AbyssCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const debugEnabled =
      params.has('debug') && process.env.NODE_ENV !== 'production';
    // Source defaults are the single source of truth; browser-local applied
    // snapshots from older builds are purged and never loaded.
    purgeLegacyConfigStorage();
    const config: SceneConfig = structuredClone(defaultSceneConfig);
    abyssAudio.attachConfig(config);
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const isNarrow = window.innerWidth <= 820;
    const isLowPower = isCoarse || isNarrow;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    abyssStore.setLoadProgress(15);

    const deviceDpr = window.devicePixelRatio || 1;
    // Desktop uses 1.25x supersampling (capped at 2x) so the fractal backdrop and
    // additive particle points render sharply even on DPR=1 displays.
    const baseCap = isLowPower
      ? Math.min(deviceDpr, 1.25)
      : Math.min(deviceDpr * 1.25, 2);
    const rawCaps = isLowPower
      ? [baseCap, Math.min(baseCap, 1.0)]
      : [baseCap];
    const dprCaps = rawCaps.filter(
      (cap, index, arr) => index === 0 || cap < arr[index - 1] - 0.001
    );
    let dprTier = 0;
    let motionActive = false;
    // Resolution depends only on viewport capability / sustained-load tier, never
    // on camera motion, so switching presets cannot pop the drawing-buffer size.
    const computeDpr = () => dprCaps[dprTier];
    let currentDpr = computeDpr();

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.className = 'block h-full w-full outline-none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(config.palette.bg);
    const fog = new THREE.FogExp2(config.palette.bg, config.lighting.fogDensity);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      config.cameras.VOID.fov,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      350
    );

    const subjectGroup = new THREE.Group();
    subjectGroup.name = 'AbyssSubjectRoot';
    scene.add(subjectGroup);

    abyssStore.setLoadProgress(45);

    const well = createAbyssWell(config);
    const backdrop = createFractalBackdrop(config);
    const morph = createMorphManifold(config, isLowPower);
    const shards = createKnowledgeShards(config, isLowPower);
    const atmosphere = createAtmosphere(config, isLowPower);
    const cosmos = createDistantCosmos(config, isLowPower);
    const blowup = createNavierStokesBlowup(config, isLowPower);

    subjectGroup.add(well.group, morph.group, shards.group);
    scene.add(backdrop.group, atmosphere.group, cosmos.group, blowup.group);

    abyssStore.setLoadProgress(80);

    const director = createCameraDirector(camera, config);
    const post = createPostEffects(renderer, scene, camera, config, isLowPower);

    const applyRenderSizing = () => {
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      const dpr = computeDpr();
      currentDpr = dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      post.setSize(w, h);
    };

    const syncRenderDpr = () => {
      const dpr = computeDpr();
      if (Math.abs(dpr - currentDpr) < 0.005) return;
      applyRenderSizing();
    };

    let disposed = false;
    let debugHandle: { dispose: () => void } | null = null;
    if (debugEnabled) {
      import('@/lib/three/debugPanel').then(({ attachDebugPanel }) => {
        if (disposed) return;
        debugHandle = attachDebugPanel(config);
      });
    }

    // 3.5s guaranteed loader timeout fallback
    const timeoutId = window.setTimeout(() => {
      abyssStore.markReady();
    }, 3500);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointer.set(nx, ny);
      director.setPointerNDC(nx, ny);
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (abyssStore.getState().cameraPreset === 'ZENITH') {
        abyssStore.setHoveredExhibit(null);
        renderer.domElement.style.cursor = 'default';
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(shards.pickables, false);
      const hitId = (hits[0]?.object?.userData?.exhibitId as ExhibitId | undefined) ?? null;
      abyssStore.setHoveredExhibit(hitId);
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'default';
    };

    const onClick = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (abyssStore.getState().cameraPreset === 'ZENITH') return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(shards.pickables, false);
      const hitId = (hits[0]?.object?.userData?.exhibitId as ExhibitId | undefined) ?? null;
      if (hitId) {
        abyssStore.selectExhibit(hitId);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      applyRenderSizing();
    };

    // Scroll steps through camera presets while always feeding the same monotonic inward zoom pulse
    // Same megastructure parameters everywhere; BIFURCATION is attenuated only
    // because its camera sits inside the huge ring's near-field glow.
    const SKY_PRESENCE: Record<CameraPresetId, number> = {
      VOID: 0.85,
      MANDELBROT: 0.6,
      BIFURCATION: 0.2,
      ARCHIVE: 0.6,
      SINGULARITY: 0.6,
      ZENITH: 1,
    };
    const CAMERA_SEQUENCE: CameraPresetId[] = [
      'VOID',
      'MANDELBROT',
      'BIFURCATION',
      'ARCHIVE',
      'SINGULARITY',
      'ZENITH',
    ];
    const WHEEL_STEP_THRESHOLD = 220;
    const WHEEL_STEP_COOLDOWN = 550;
    let zoomPhase = 0;
    let zoomPulse = 0;
    let wheelAccum = 0;
    let lastWheelStepAt = -Infinity;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const pulse = Math.min(Math.abs(e.deltaY) * 0.0009, 0.18);
      zoomPulse = Math.min(zoomPulse + pulse, 1.2);
      abyssAudio.pulseScroll(pulse);

      if (abyssStore.getState().cameraLocked) {
        wheelAccum = 0;
        return;
      }

      const now = performance.now();
      if (now - lastWheelStepAt < WHEEL_STEP_COOLDOWN) return;

      wheelAccum += e.deltaY;
      if (Math.abs(wheelAccum) < WHEEL_STEP_THRESHOLD) return;

      const direction = wheelAccum > 0 ? 1 : -1;
      const currentPreset = abyssStore.getState().cameraPreset;
      const currentIndex = Math.max(0, CAMERA_SEQUENCE.indexOf(currentPreset));
      const nextIndex = Math.min(
        CAMERA_SEQUENCE.length - 1,
        Math.max(0, currentIndex + direction)
      );
      if (nextIndex !== currentIndex) {
        abyssStore.setCameraPreset(CAMERA_SEQUENCE[nextIndex]);
      }
      wheelAccum = 0;
      lastWheelStepAt = now;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let firstFrameDone = false;
    let motionClearAt = 0;
    let frameEma = 0;
    let slowTime = 0;
    let healthyTime = 0;
    let lastTierChangeAt = -Infinity;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const elapsed = clock.elapsedTime;
      const state = abyssStore.getState();

      fog.density = config.lighting.fogDensity;

      const clampedDt = Math.min(dt, 0.05);
      zoomPhase += (config.vertigo.zoomSpeed + zoomPulse) * clampedDt;
      zoomPulse *= Math.exp(-clampedDt * 3.0);
      if (zoomPulse < 0.0005) zoomPulse = 0;

      // Update shard transforms/orbit/spin first so the camera's stele-relative
      // focus lock reads the exact same-frame pose that will be rendered.
      shards.update(
        elapsed,
        dt,
        state.hoveredExhibitId,
        state.activeExhibitId,
        config,
        reducedMotion,
        motionActive
      );

      const activeMorph = director.update(
        dt,
        state.cameraPreset,
        state.activeExhibitId,
        state.morphOverride,
        shards,
        subjectGroup,
        config,
        reducedMotion
      );
      abyssStore.setMorphCurrent(activeMorph);

      // Motion-time resolution scaling with a short settle debounce
      const cameraMoving = director.isTransitioning();
      if (cameraMoving) motionClearAt = elapsed + 0.16;
      // Motion flag only defers engraving texture refreshes; render DPR stays constant.
      motionActive = cameraMoving || elapsed < motionClearAt;

      // Sustained-load governor (only while camera is at rest)
      if (!reducedMotion) {
        const sample = Math.min(dt, 0.2);
        frameEma = frameEma === 0 ? sample : frameEma * 0.92 + sample * 0.08;
        if (!motionActive && elapsed > 5) {
          if (frameEma > 0.02) {
            slowTime += clampedDt;
            healthyTime = 0;
          } else if (frameEma < 0.0185) {
            healthyTime += clampedDt;
            slowTime = 0;
          } else {
            slowTime = Math.max(0, slowTime - clampedDt * 0.5);
            healthyTime = Math.max(0, healthyTime - clampedDt);
          }
          if (slowTime > 1.5 && dprTier < dprCaps.length - 1) {
            dprTier += 1;
            lastTierChangeAt = elapsed;
            slowTime = 0;
            healthyTime = 0;
            syncRenderDpr();
          } else if (healthyTime > 5 && dprTier > 0 && elapsed - lastTierChangeAt > 10) {
            dprTier -= 1;
            lastTierChangeAt = elapsed;
            healthyTime = 0;
            slowTime = 0;
            syncRenderDpr();
          }
        }
      }

      well.update(elapsed, dt, config, zoomPhase, reducedMotion);
      backdrop.update(zoomPhase, config, reducedMotion);
      morph.update(elapsed, activeMorph, config);
      atmosphere.update(elapsed, dt, config, reducedMotion);
      const isZenith = state.cameraPreset === 'ZENITH';
      subjectGroup.visible = !isZenith;
      atmosphere.group.visible = !isZenith;
      cosmos.setBodiesVisible(!isZenith);
      cosmos.update(elapsed, dt, reducedMotion);
      // The sky megastructure persists in every camera, with per-preset presence
      // so ZENITH gets the hero intensity while other views keep it in the sky.
      blowup.update(elapsed, dt, reducedMotion, SKY_PRESENCE[state.cameraPreset]);
      post.updateConfig(config, reducedMotion);

      post.render(dt);

      if (!firstFrameDone) {
        firstFrameDone = true;
        window.clearTimeout(timeoutId);
        abyssStore.markReady();
      }
    };

    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      debugHandle?.dispose();
      well.dispose();
      backdrop.dispose();
      morph.dispose();
      shards.dispose();
      atmosphere.dispose();
      cosmos.dispose();
      blowup.dispose();
      post.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-screen w-screen overflow-hidden bg-[#030508]"
      aria-label="NULL HORIZON 3D Sanctum"
    />
  );
}
