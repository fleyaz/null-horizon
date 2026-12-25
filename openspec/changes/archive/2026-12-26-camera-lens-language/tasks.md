# Tasks

## 1. Lens Presets Configuration

- [x] 1.1 Extend `CameraPresetConfig` in `lib/config/sceneConfig.ts` with a `roll` field (degrees) and update the five presets (`VOID`, `MANDELBROT`, `BIFURCATION`, `ARCHIVE`, `SINGULARITY`) with the position, target, FOV, and roll values from design.md D6; verify with `npx tsc --noEmit` and a `?debug`-free dev load without console errors.
- [x] 1.2 Confirm any code constructing camera presets defaults missing `roll` to `0` and that `debugPanel` / `resetDefaults` still round-trip the updated config object; verify JSON export includes `roll` values.

## 2. Camera Director: Arc Transitions, Roll, Composition

- [x] 2.1 Refactor `lib/three/cameraDirector.ts` to damp camera position in spherical coordinates `(radius, yaw, polar)` around pivot `(0, 0.6, 0)` with yaw unwrapping and a critically damped smooth-damp integrator (~0.55 s) for all scalar channels (position sphericals, target xyz, FOV, roll); verify each preset settles on its configured position/target within ~1.5 s and mid-flight preset changes show no discontinuity.
- [x] 2.2 Apply roll via `camera.rotateZ` after `camera.lookAt`, including the pointer-parallax offset position; verify settled roll matches config on each preset and parallax does not cancel the tilt.
- [x] 2.3 Add the `ARCHIVE` active-exhibit tangent offset (~0.55 units opposite the shard's right side) so the focused shard sits near the right third; verify shard hover, click selection, and drawer opening still work and the shard is not centered.
- [x] 2.4 Implement aspect-aware effective FOV (`16/9` reference; widen vertical FOV only when `aspect < 16/9`) computed per frame from `camera.aspect`; verify resizing between `1440×900`, `1920×817` (or wider), and `390×844` preserves horizontal framing without cropping the subject.
- [x] 2.5 Preserve `prefers-reduced-motion` behavior (snap channels instantly, no pointer parallax) and ensure `LOCK CAM` + wheel still leaves the preset unchanged; verify via DOM status text after wheel events.

## 3. Distant Cosmos Framing Calibration

- [x] 3.1 Verify/project the ringed planet and satellite under the new preset framings; adjust positions or sizes in `lib/three/distantCosmos.ts` so `BIFURCATION` shows the ringed planet on the left and satellite on the right, and `VOID` shows a tilted horizon with the satellite (or adjust preset yaw/target) — verify with screenshots.
- [x] 3.2 Confirm `MANDELBROT` remains a fully immersed top-down fractal view with no sky or distant bodies in frame; verify with screenshot.

## 4. Visual and Build Verification

- [x] 4.1 Capture screenshots of all five settled presets at `1440×900` and compare each against its intended lens character; tune config values if a preset looks off-center, clipped, or overlaps the HUD panels.
- [x] 4.2 Verify transitions visually (at least `VOID → MANDELBROT`, `BIFURCATION → SINGULARITY`, and a mid-flight interruption) and confirm no shader/console errors.
- [x] 4.3 Run `npx tsc --noEmit` and `npm run build` and confirm both pass with zero errors.

## Workflow follow-up

- Sync the `camera-lens-language` delta spec into main specs and archive the change after user review.
