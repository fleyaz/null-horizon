# Design

## 1. Camera transition continuity

### Diagnosis
Sampling camera pose per rAF during preset switches showed:
- Position interpolation is already smooth (spherical SmoothDamp around PIVOT).
- Look target was damped in raw Cartesian coordinates. Target distance varies widely (ARCHIVE/SINGULARITY target ~5–7 units from camera, ZENITH target ~99 units), so the same Cartesian damping produced large angular velocities at the start of transitions (ARCHIVE→SINGULARITY ≈ 7.6°/frame, SINGULARITY→ZENITH ≈ 16°/frame at ~60fps), while e.g. VOID→MANDELBROT was only ~1–2°/frame. This reads as an initial snap.
- `AbyssCanvas` switched DPR from 1.25× (rest) to 1.0× (0.8 × 1.25 motion scale) on the first transition frame and back after settling, changing the canvas buffer (e.g. 1575→1260 px) at every transition start/end — a visible sharpness pop.

### Fix in `lib/three/cameraDirector.ts`
Replace targetX/targetY/targetZ channels with:
- `lookYaw = atan2(dir.x, -dir.z)`, `lookPitch = asin(dir.y)`, `lookDist = |target - pos|` derived from desired `targetPos`/`targetLook` (including ARCHIVE shard-relative anchor).
- Damp `lookYaw` (shortest-angle unwrap), `lookPitch`, and `lookDist` with the same `DampedChannel` and `SMOOTH_TIME = 0.5` as position/fov/roll.
- Build `currentDir` from damped yaw/pitch; `currentTarget = currentPos + currentDir * max(lookDist, 2)`.
- Keep ARCHIVE rigid lock: `lockBlend` lerps `finalPos` toward `targetPos` and `finalLook` toward `targetLook`; actual orientation uses `finalLook` (lookAt), so when lockBlend→1 it is exactly the stele-relative pose.
- `isTransitioning`: posError > 0.45 || angular error between damped/desired direction > 0.012 rad || fov error > 0.6 || roll error > 0.6.
- `syncChannelsToPose` initializes look channels from pos/look as well.

Result: view-direction angular velocity is bounded by the angle difference × damping curve, independent of target distance. Measured after fix: per-frame angular deltas no longer spike (SINGULARITY↔ZENITH/ARCHIVE transitions follow the same smooth acceleration profile as adjacent VOID↔MANDELBROT).

### Fix in `components/canvas/AbyssCanvas.tsx`
- Remove `MOTION_SCALE` and motion factor from `computeDpr`; resolution depends only on `dprCaps[dprTier]`.
- On camera motion start/end, do not call `syncRenderDpr()`; `motionActive` remains only for shard texture deferral.
- Low-power governor still steps tiers on sustained slow/healthy frame time; desktop `dprCaps = [baseCap]` so it is fully constant.
- ZENITH-only foreground hiding remains (subjectGroup/atmosphere/cosmos bodies); no DPR change accompanies it.

### Sky megastructure persistence
`AbyssCanvas` passes a per-preset presence weight to `blowup.update` (updated to accept a numeric `presence` 0..1) instead of a boolean:

| Preset | Presence |
|---|---|
| VOID | 0.85 |
| MANDELBROT | 0.60 |
| BIFURCATION | 0.20 |
| ARCHIVE | 0.60 |
| SINGULARITY | 0.60 |
| ZENITH | 1.00 |

All presets share the same skyBlowup parameters; only this render-intensity weight differs. BIFURCATION stays lower because its near-origin camera sits inside the ring's near-field glow — at 1.0 the entire frame washes to white (verified by screenshot).

The module smooths the incoming weight with `1−exp(−dt·4.5)` and scales ring/beam intensity by it, so the megastructure is rendered in every camera and eases rather than toggling at transition start. Lower weights keep it as a faint huge backdrop in BIFURCATION/VOID without washing out the foreground.

ARCHIVE focus anchor is mirrored across the stele axis (`ARCHIVE_TANGENT_OFFSET = -0.8`, local camera `(0.8, 0.35, 3.05)`, look `(0.8, 0, 0)`) so the focused stele occupies the left third while the existing right-side ExhibitDrawer holds the formula/copy; verified screenshot shows no text-on-stele overlap. CAM_03 BIFURCATION is re-angled across the abyss (`[-8.5, 1.8, 11.5] → [-1.95, 1.7, 0.16]`, FOV 32) so the bifurcation tree and steles occupy the centre-right while the faint sky megastructure stays on the left, matching the user's requested left/right separation.

## 2. Unified collapsible Control Deck

Replace bottom-left CameraBar + top-right nav cluster with `components/hud/ControlDock.tsx` mounted from `app/page.tsx`; `TopNav` keeps only brand + coordinate/current-camera status and the `abyssAudio.init/dispose` effect; delete `CameraBar.tsx`.

Layout (fixed bottom-left, `z-50`, `bottom-4 left-4 sm:bottom-8 sm:left-8`, width 292px max `calc(100vw-2rem)`):
1. Header: `CONTROL DECK` left; SOUND pill (`data-sound-toggle`, `aria-pressed`, dot + SOUND) + `−` collapse button right (`aria-expanded`, `aria-label="Collapse control deck"`).
2. Camera list (6 rows, same CameraButton style with code + label, active state). The SANCTUM / ARCHIVE / AXIOM section pills are removed — camera rows are the navigation.
3. LOCK CAM button + DIMENSION FOLD block (same logic/markup as old CameraBar).
4. Collapsed state: compact bottom-left pill containing restore button (`aria-expanded=false`, shows active camera) and a mini SOUND toggle button (still `data-sound-toggle`), so sound remains reachable.
- On mount, if `window.innerWidth < 760` default to collapsed (avoids overlapping brand on phones); hydration starts expanded then collapses in effect.
- Existing audio first-gesture ignore (`closest('[data-sound-toggle]')`), store actions, camera ARCHIVE selection behavior (`selectExhibit('logistic-mandelbrot')` when needed), and text scramble remain unchanged.
- z-order: dock `z-50` so it stays clickable above the right-side ARCHIVE exhibit drawer / AXIOM overlay; brand header remains `pointer-events-none` except children; top-right is empty.

## Verification

- Playwright per-frame camera sampling before/after fix: first-frame angular spikes eliminated (e.g., SINGULARITY→ZENITH from 16°/frame to <1°/frame; ARCHIVE→SINGULARITY from 7.6°/frame to <1.5°/frame); DPR/canvas width constant (1.25×, 1575px at DPR1) across all transitions; transitions settle ~1.3–1.8s including ARCHIVE lock.
- Playwright screenshots/interaction: expanded deck top-right contains nav + sound + 6 cameras + lock + fold; no bottom-left panel; collapse pill restores full deck; sound toggle works collapsed/expanded; narrow viewport starts collapsed; BIF/VOID/ZENITH visuals unaffected.
- `tsc --noEmit`, `npm run build`, `openspec validate camera-continuity-hud-dock --strict`.


## Debug workflow (Apply + sliders)

- Storage: `abyss:applied-config:v1` holds only configs explicitly applied via `Apply Config`. Legacy `abyss:debug-config:v1/v2` draft keys are removed on load. `AbyssCanvas` always calls `loadAppliedConfig(config)` before creating scene modules, so `/` and `/?debug` start from the same applied config (or defaults).
- Debug panel edits (slider drag, numeric input, per-slider reset, morph override) mutate the live config for immediate preview only; nothing is written to localStorage until `Apply Config` is clicked. `Apply Config` calls `saveAppliedConfig(config)` and briefly renames itself to `APPLIED ✓`; `Reset Defaults` applies `defaultSceneConfig` in place, clears applied storage, resyncs camera proxies and updates all controls. Unsaved preview edits vanish on reload, since the debug page re-reads applied config.
- Slider CSS bug: lil-gui's `.lil-gui .lil-controller button { width: 100% }` overrode `.abyss-debug-reset { width: 18px }`, stretching the reset button to the whole widget and collapsing `.lil-slider` to 2px. Scoped rules under `.lil-gui .lil-controller .abyss-debug-reset` fix it to 18px flex-basis; measured slider width ~98px and drag changes value (0.60→0.74), without writing applied storage until Apply.
- Verified: stale v1/v2 drafts ignored; drag changes preview; Apply persists; normal `/` loads applied (tested intensity=0 removing ring); re-entering debug reads applied; unapplied preview discarded on reload; Reset Defaults clears applied and restores defaults.
