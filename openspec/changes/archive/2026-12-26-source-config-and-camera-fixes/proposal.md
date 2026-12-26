# Source-only config, CAM_02 fixed axis, CAM_03 frontal framing

## Why
- `Apply Config` previously wrote a browser-local `localStorage` snapshot, so tuned values were invisible to the repo/agent and stale snapshots shadowed later source-default updates (e.g. CAM_02 central axis).
- CAM_02 (`MANDELBROT`) still moved with pointer parallax, breaking the centered central-axis composition.
- CAM_03 (`BIFURCATION`) was oblique; the user wants it facing the fractal manifold and steles head-on.

## What Changes
- **Source-only defaults**: normal and debug pages always load `defaultSceneConfig` from `lib/config/sceneConfig.ts`; legacy `abyss:applied-config:v1` / debug draft keys are purged on init and never read. Debug edits remain live preview only. `Apply Config` becomes `Copy Config JSON`, which copies the working config and prompts to give the JSON to Claude to write into source defaults; `Reset Defaults` restores source defaults.
- **CAM_02**: pointer parallax targets zero while `MANDELBROT` is active, so camera and subject parallax stay locked on the central axis.
- **CAM_03**: frontal centered framing `position [0, 2.2, 13]`, `target [0, 1.9, 0]`, FOV 36, roll 0, facing the fractal manifold and orbiting steles.

## Impact
Affected code: `lib/three/debugPersistence.ts`, `lib/three/debugPanel.ts`, `components/canvas/AbyssCanvas.tsx`, `lib/three/cameraDirector.ts`, `lib/config/sceneConfig.ts`. Specs: `fractal-abyss`, `camera-lens-language`.
