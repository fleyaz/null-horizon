# Tasks

## 1. Persistence and Loading Order

- [x] 1.1 Create `lib/three/debugPersistence.ts` with `loadSavedDebugConfig`, `saveDebugConfig`, `clearSavedDebugConfig` using a versioned localStorage key and safe deep-assign that validates keys, types, and numeric arrays; verify corrupt/missing storage is ignored.
- [x] 1.2 Call `loadSavedDebugConfig(config)` in `AbyssCanvas.tsx` immediately after cloning `defaultSceneConfig`, before constructing well/morph/shards/camera director; verify saved values (including camera presets) are used on first frame.

## 2. Live Parameters Required by the Panel

- [x] 2.1 Update `lib/three/knowledgeShards.ts` to compute each stele's base orbit position from `cfg.shards.orbitRadius`, `baseHeight`, `heightStep` every frame (storing spiral angle/index per node), so these controls take effect live without breaking focus frames or raycast picking.
- [x] 2.2 Verify well (`baseRadius`, `scaleDecay`, `depthStep`, `rotationSpeed`), morph (`pointSize`, `tetherOpacity`), post (`fisheyeStrength`, `chromaticAberration`, `bloomIntensity`), lighting, parallax, and vertigo parameters are read live each frame; adjust any module that caches them at construction.

## 3. Debug Panel Completion

- [x] 3.1 Add a `Cameras` folder with per-preset proxy controls for position XYZ, target XYZ, FOV, roll, and morph that write back into `config.cameras`; verify dragging a camera control moves the live camera (in the matching preset) without reload.
- [x] 3.2 Complete folders: shards orbit/rig (all 7 params), well (`baseRadius`, `scaleDecay`, `depthStep`, `rotationSpeed`), morph/post/lighting/parallax/vertigo live params; keep `Copy Config JSON` exporting the live config and `Reset Defaults` restoring `defaultSceneConfig`, clearing storage, and syncing proxies + controller displays.
- [x] 3.3 Persist every change to localStorage via `saveDebugConfig`; open key folders by default and verify panel layout is usable at `1440×900` and gated behind `?debug` in development.
- [x] 3.4 Add an individual `↺` reset button beside every numeric slider that restores only that control's `defaultSceneConfig` value, updates the live scene/saved snapshot, and leaves other edited controls untouched; verify all numeric sliders have a reset button and isolating one reset works.

## 4. Verification

- [x] 4.1 Run the dev preview with `?debug`: verify all folders/sliders exist, camera + orbit + lens + light changes apply live, `Copy Config JSON` includes edited values, Reset Defaults restores values and clears storage.
- [x] 4.2 Reload with `?debug` after editing and confirm saved values persist and scene initializes from them; confirm without `?debug` the panel is absent and defaults are used.
- [x] 4.3 Run `npx tsc --noEmit` and `npm run build` with zero errors and no console runtime errors.

## Workflow follow-up

- Sync the modified `fractal-abyss` requirement into main specs, archive the change, and commit after user review.
