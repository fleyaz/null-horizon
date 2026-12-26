# Tasks

## 1. Sky blow-up module

- [x] 1.1 Create `lib/three/navierStokesBlowup.ts` with the giant ring disc shader (singularity core, ragged turbulent rim, concentric spiral vortex striations, slow differential rotation/breathing) and diagonal additive beam.
- [x] 1.2 Respect reduced-motion (freeze animation), low-power (fewer shader octaves), palette colors, and provide update/dispose.

## 2. Config and integration

- [x] 2.1 Add `skyBlowup` block to `SceneConfig` and `defaultSceneConfig`.
- [x] 2.2 Integrate creation, per-frame update, and disposal in `AbyssCanvas.tsx`.
- [x] 2.3 Add `NS Sky Blow-up` debug folder sliders (11 controls with per-slider reset and persistence).

## 3. Visual tuning and verification

- [x] 3.1 Tune placement, scale, brightness, banding, rim, core, and beam via Playwright screenshots at VOID and BIFURCATION; verify foreground occlusion and no over-bright/clipping.
- [x] 3.2 Verify reduced-motion static behavior, low-power shader compile, debug sliders live + persistence + reset, no console errors/asset requests.
- [x] 3.3 Typecheck, production build (with dev server stopped first or after verification), validate `openspec validate sky-blowup --strict`.
