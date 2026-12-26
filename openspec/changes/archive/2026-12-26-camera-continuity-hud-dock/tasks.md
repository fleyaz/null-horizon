# Tasks

## 1. Camera transition continuity

- [x] 1.1 Refactor `cameraDirector.ts` to damp look direction as yaw/pitch/lookDist channels instead of Cartesian target; preserve ARCHIVE lockBlend and transition detection.
- [x] 1.2 Remove desktop motion DPR scaling and motion-triggered `syncRenderDpr` in `AbyssCanvas.tsx`; keep low-power sustained-load governor only.
- [x] 1.3 Measure per-frame angular/position deltas across all preset transitions and confirm no initial snap or DPR change.

## 2. Unified collapsible HUD

- [x] 2.1 Create `components/hud/ControlDock.tsx` merging section nav, SOUND toggle, camera presets, LOCK CAM, DIMENSION FOLD; collapsible top-right with compact pill + mini sound toggle; default collapsed under 760px.
- [x] 2.2 Reduce `TopNav.tsx` to brand/status + audio init; update `app/page.tsx`; remove `CameraBar.tsx`.
- [x] 2.3 Verify expanded/collapsed behavior, sound toggle in both states, narrow viewport, camera/section selection, no overlap.

## 3. Verification

- [x] 3.1 Typecheck, build (dev server stopped), dev-server smoke test, validate `openspec validate camera-continuity-hud-dock --strict`.

## 4. Sky megastructure persistence (user follow-up)

- [x] 4.1 Pass numeric per-preset presence to `blowup.update` (VOID .45, MANDELBROT .28, BIFURCATION .1, ARCHIVE .3, SINGULARITY .3, ZENITH 1) with smooth blending so the sky object always exists and never pops.
- [x] 4.2 Verify all-camera screenshots: object present everywhere, BIFURCATION readable, ZENITH unchanged; update sky-blowup/camera-lens-language specs.
- [x] 4.3 Raise Control Deck z-index above exhibit drawer and verify switching presets from ARCHIVE with drawer open.

## 5. CAM_03 re-angle for megastructure-on-left

- [x] 5.1 Reposition BIFURCATION camera across the abyss looking rightward (position −8.5/1.8/11.5, target −1.95/1.7/0.16, FOV 32) so subject sits centre-right and the faint megastructure sits left; update camera-lens-language scenario and docs.

## 6. Debug parity

- [x] 6.1 Bump debug storage key to v2 so stale snapshots cannot override current defaults in `/?debug`.
- [x] 6.2 Dynamically pad camera target slider ranges so ZENITH target.z (-88.8) and other far targets display/edit truthfully; verify `/?debug` config matches normal page.

## 7. Debug Apply workflow, draggable sliders, bottom-left dock

- [x] 7.1 Replace draft auto-save with explicit applied config storage (`abyss:applied-config:v1`); normal and debug pages always initialize from applied config; unsaved debug previews are discarded on reload.
- [x] 7.2 Add `Apply Config` action with `APPLIED ✓` feedback; Reset Defaults clears applied config; per-slider resets touch only live preview.
- [x] 7.3 Fix reset-button CSS overriding slider width (98px slider restored) and verify drag tuning, Apply persistence, normal-page load, debug re-read, Reset Defaults.
- [x] 7.4 Move ControlDock to bottom-left; verify layout and update hud-controls spec/design/proposal.

## 8. Remove section pills

- [x] 8.1 Remove SANCTUM / ARCHIVE / AXIOM pills from ControlDock; move SOUND toggle into the deck header; keep cameras, LOCK CAM, DIMENSION FOLD and collapsed mini Sound button; update hud-controls spec/design/proposal.

## 9. Presence tuning and ARCHIVE stele-left layout

- [x] 9.1 Confirm 1–5 share the same skyBlowup params; raise presence to VOID .85 / MANDELBROT .6 / ARCHIVE .6 / SINGULARITY .6 / ZENITH 1.0 while keeping BIFURCATION .2 (full strength washes the frame white in its near-field).
- [x] 9.2 Mirror ARCHIVE focus anchor (`ARCHIVE_TANGENT_OFFSET = -0.8`, camera local (0.8,.35,3.05)) so the stele sits left and right-side formula/copy no longer overlaps; update camera-lens-language spec/design/proposal.
