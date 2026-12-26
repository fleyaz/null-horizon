# Design

## Context

See proposal.md — Why. `lib/three/debugPanel.ts` uses `lil-gui` directly with a flat list of folders; `debugPanel` is dynamically imported in `AbyssCanvas.tsx` after scene objects are created (`well`, `morph`, `shards`, `atmosphere`, `cosmos`, `director`, `post`). `sceneConfig.ts` is read live by most update loops, but `knowledgeShards.ts` stores `basePos` at construction so `orbitRadius` / `baseHeight` / `heightStep` changes are ignored. The skill reference `.agents/skills/3d-art-direction-workflow/references/universal-debug-panel.ts` recommends explicit camera/composition controls, localStorage persistence, reset, and Copy Config JSON.

## Goals / Non-Goals

**Goals:**
- Expose every live-tunable parameter, including all five camera presets and all shard orbit/rig parameters.
- Changes apply immediately without page reload; saved edits survive reload with `?debug`; Reset restores defaults and clears storage; Copy JSON exports the edited config.
- Load saved overrides before scene modules are constructed.

**Non-Goals:**
- Changing scene defaults, camera framing, visual style, or post-processing chain.
- Exposing structural params that require rebuilding buffers/textures/meshes (`well.ringCount`, `well.ribCount`, `morph.particleCount`, `morph.realAxisSpan`, `morph.bifurcationHeight`, `morph.spiralDustCount`, `atmosphere` filamentCount, `lighting.shaftRadius`) or the cross-module palette colors (kept in `sceneConfig.ts`).
- Adding a RigManifest abstraction or production-accessible debug panel; gating remains `?debug` + development build.

## Decisions

### D1. Persistence module (`lib/three/debugPersistence.ts`)
Export `DEBUG_STORAGE_KEY = 'abyss:debug-config:v1'`, `loadSavedDebugConfig(config)`, `saveDebugConfig(config)`, `clearSavedDebugConfig()`. `loadSavedDebugConfig` parses JSON safely (ignore errors/corrupt data) and deep-assigns only keys that already exist in `config` with matching primitive types; for numeric array tuples (camera position/target) it copies element-wise only when the stored value is an array of matching length with numeric entries. `AbyssCanvas` calls it immediately after cloning `defaultSceneConfig`, before `createAbyssWell` / `createKnowledgeShards` / `createCameraDirector` etc., so both init-time and live values start from saved state.

### D2. Camera preset controls
Add a `Cameras` folder with one subfolder per preset (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`). For each preset create a proxy object exposing `posX/posY/posZ`, `tgtX/tgtY/tgtZ`, `fov`, `roll`, `morph`; each `onChange` writes back into the corresponding `config.cameras[preset]` tuple/element. `cameraDirector` reads `config.cameras[preset]` every frame, so controls are live. Keep proxies in a list so Reset Defaults refreshes their values and calls `updateDisplay()` on all controllers. (ARCHIVE with an active exhibit follows the stele-relative anchor by design; preset values affect ARCHIVE when no exhibit is focused or during transitions.)

### D3. Live shard orbit parameters
In `knowledgeShards.ts`, store each node's spiral `angle` and `index`; in `update`, compute `pivot.position.x/z` from `cfg.shards.orbitRadius * (0.88 + i * 0.06)` and `y` from `cfg.shards.baseHeight + i * cfg.shards.heightStep` each frame (plus float/lift), instead of a frozen `basePos`. This makes orbitRadius/baseHeight/heightStep live and keeps focus-frame matrices consistent. Bind all shards fields: `orbitRadius [1.5, 6, 0.05]`, `baseHeight [-2, 4, 0.05]`, `heightStep [0, 1, 0.01]`, `springStiffness [40, 400, 5]`, `springDamping [4, 40, 1]`, `hoverTilt [0, 0.6, 0.02]`, `orbitSpeed [0, 0.25, 0.005]`.

### D4. Completed folders and live ranges
- `Abyss Well`: `baseRadius [3, 12]`, `scaleDecay [0.5, 0.95]`, `depthStep [0.5, 4]`, `rotationSpeed [-0.2, 0.2]`.
- `Mandelbrot ↔ Logistic`: `pointSize`, `tetherOpacity` (existing).
- `Stylized Lens`: `fisheyeStrength`, `chromaticAberration`, `bloomIntensity` (existing live).
- `Light & Fog`: existing four live intensities/fog.
- `Spatial Parallax` and `Abyss Vertigo`: existing live params.
- `Director Actions`: `morphOverride`, `Copy Config JSON`, `Reset Defaults`; Reset restores `structuredClone(defaultSceneConfig)` into the same `config` object, clears localStorage, syncs camera proxies, updates all controllers, and calls `abyssStore.setMorphOverride(null)`.
- Every controller's `onChange` calls `saveDebugConfig(config)`.
- Each numeric slider gets an adjacent `↺` reset button injected into its `.lil-widget` (class `abyss-debug-reset`) whose click sets only that parameter back to its default from a snapshot of `defaultSceneConfig`, invokes the same apply callback (for camera proxies), updates the controller display, and saves the config; other controls stay untouched.
- Panel title `ABYSS // ART DIRECTOR`, width 320; open `Director Actions`, `Cameras`, and `Knowledge Shards (Rig)` by default; others collapsed.

### D5. Loading order
`AbyssCanvas` imports `loadSavedDebugConfig` statically (tiny module, no lil-gui) and calls it right after `structuredClone(defaultSceneConfig)` when `?debug` is active in development. `attachDebugPanel` stays dynamically imported only under that condition, using the already-merged `config` so the panel shows saved values. A `disposed` guard set in the effect cleanup prevents the async import from attaching a stale/duplicate panel after React StrictMode's dev double-mount or an early unmount (which otherwise produced two overlapping lil-gui roots bound to different config objects).

## Risks / Trade-offs

- [Corrupt or stale localStorage breaks scene] → try/catch parse, key/type/length checks, ignore unknown keys; Reset clears storage.
- [Camera preset editing while in ARCHIVE locked focus appears to do nothing] → documented in design/tooltips; use other presets or close exhibit to tune ARCHIVE defaults.
- [Reset/refresh leaves proxy values stale] → Track camera proxy objects and synchronize before `controllersRecursive().updateDisplay()`.
- [Live shard position changes conflict with hover lift/focus] → base position recomputed before adding `floatY + lift`; focus frame reads the updated pivot transforms.
