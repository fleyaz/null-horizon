# Design

## Context

See proposal.md — Why. The current camera rig (`lib/three/cameraDirector.ts`) stores Cartesian position/target/FOV and dampens each with a first-order exponential lerp (`1 - exp(-3.4 * dt)`). Presets in `lib/config/sceneConfig.ts` all sit near the world midline with FOV 38–52 and no roll. `ARCHIVE` targets a radial offset from the active shard, keeping it centered. The planetary horizon uses a radius-220 sphere with its north pole at `y = -6.5`; distant bodies are fixed world positions at `z ≈ -160` to `-165`.

## Goals / Non-Goals

**Goals:**
- Distinct lens character per preset (focal length, off-axis framing, roll, subject placement).
- Arc-shaped, critically damped transitions that remain interruptible.
- Aspect-ratio-safe framing for portrait/narrow viewports.
- Keep the existing public handle API (`update`, `setPointerNDC`) and store contract unchanged.

**Non-Goals:**
- Wheel-driven camera FOV impulse, idle breathing drift, per-preset fisheye/post-processing, depth of field, keyboard shortcuts, and audio (deferred to later changes).
- Changing `LOCK CAM` semantics or HUD layout.

## Decisions

### D1. Spherical interpolation around a fixed scene pivot
Represent camera position relative to a pivot `(0, 0.6, 0)` as `(radius, yaw, polar)`. Damp these three scalars toward the target preset instead of Cartesian coordinates. Damping in spherical space naturally produces an orbital arc for large moves (e.g. `VOID → MANDELBROT` sweeps overhead) while converging to the same destination; small moves remain visually equivalent to straight lines. Yaw targets are unwrapped to the nearest equivalent angle to avoid long-way spins. Alternative considered: explicit quaternion slerp with a transition progress timer — rejected because it complicates interruption and ARCHIVE's continuously updated shard target.

### D2. Critically damped scalar channels (SmoothDamp) for cinematic easing
Replace exponential lerp with a critically damped spring integrator per scalar (`radius`, `yaw`, `polar`, target `x/y/z`, `fov`, `roll`) with smooth time ≈ 0.5 s (settles to 2% in ~1.5 s). This yields slow start, accelerated middle, and soft settle, and carries velocity across mid-transition preset changes. Alternative considered: piecewise cubic easing on a normalized progress — rejected because re-targeting mid-flight produces velocity discontinuities.

### D3. Roll applied as a post-lookAt local Z rotation
Store `roll` in degrees in `CameraPresetConfig` and apply `camera.rotateZ(degToRad(roll))` after `camera.lookAt(currentTarget)`. Roll is damped with the other channels. Static roll remains under reduced motion, but transitions snap directly and parallax is disabled (existing behavior extended to all channels).

### D4. `ARCHIVE` right-third composition via tangent look-target offset
When an exhibit is active, compute the existing radial camera anchor, then shift both camera anchor and look target along the horizontal tangent (`(r.z, 0, -r.x)`) by a small negative offset (~0.4 units) so the active shard sits near the right third. The shard world position itself is untouched, so spring hover, raycast picking, and drawer logic stay valid.

### D5. Aspect-aware vertical FOV
Define reference aspect `16/9`. For `aspect < 16/9`, compute `vfov = 2 * atan(tan(baseVfov / 2) * (16/9) / aspect)`; for wider aspects use `baseVfov`. Recompute each frame from `camera.aspect`, so window resize and device rotation update framing automatically. This preserves horizontal coverage in portrait without shrinking desktop compositions.

### D6. Preset parameter starting set
| Preset | Position | Target | FOV | Roll | Morph |
|---|---|---|---|---|---|
| `VOID` | `[-4.6, 4.8, 11.6]` | `[-3.2, -4.6, -0.6]` | 54 | −3.5° | 0.35 |
| `MANDELBROT` | `[1.8, 13.4, 1.4]` | `[-0.7, -2.8, 0.3]` | 62 | +12° | 0.0 |
| `BIFURCATION` | `[-1.6, 1.8, 12.0]` | `[-1.2, 1.7, -1.0]` | 30 | +4° | 1.0 |
| `ARCHIVE` | `[3.8, 2.9, 5.8]` | `[0, 1.6, 0]` | 34 | −3° | 0.65 |
| `SINGULARITY` | `[0.3, -2.8, 3.6]` | `[0, -8.5, 0.5]` | 74 | +20° | 0.85 |

Distant bodies (`distantCosmos.ts`) are verified against these framings: the ringed planet sits at `[-30, -28, -165]` and the orbital satellite at `[49, -30, -160]` so both stay inside the narrow sky strip of VOID while remaining above the horizon in BIFURCATION; `SINGULARITY` pitches down steeply toward the abyss so interior/top-down presets show no distant bodies. VOID's low vantage and steep downward pitch keep the planet filling most of the frame with only a thin band of sky. Values are art-directed and may be tuned after screenshot review without changing the spec.

## Risks / Trade-offs

- [Roll and ultra-wide FOV can increase motion discomfort] → Keep roll values moderate on primary views (≤ 12°) except `SINGULARITY`; honor `prefers-reduced-motion` by snapping transitions; all values centralized in `sceneConfig.ts` for tuning.
- [Telephoto compression + moved cameras may push distant bodies out of frame] → Recompute projections for each preset and adjust `distantCosmos.ts` positions; verify via screenshots.
- [`ARCHIVE` offset can drift the shard off-screen on narrow viewports] → Aspect-aware FOV preserves horizontal coverage; verify portrait framing after implementation.
- [Constant pivoting means some transitions could pass through geometry] → Pivot near the well center and preset radii remain outside the well; visually verify each pair of the 5 presets.
- [Raycasting uses the rolled camera] → `Raycaster.setFromCamera` works with any camera orientation; verify shard hover/click still selects correctly.

## Migration Plan

No data migration. Roll back by reverting the camera config and director changes; `roll` defaults to 0 for any preset missing it during incremental edits.
