# Design

## Scope

This change keeps the **first-version sky phenomenon** (annular vortex tunnel + diagonal beam from commit `95fc418`) and adds/preserves the dedicated **ZENITH** hero camera, golden-ratio composition, scene isolation, and camera/audio integration. The strict DSS 19-arm model and the aesthetic overhaul of it were evaluated and rolled back per user feedback; the model will be redesigned separately later on top of this camera/isolation framework.

## Sky phenomenon (restored first version)

- `lib/three/navierStokesBlowup.ts` restored from `95fc418`: 220×220 ring disc shader (luminous singularity core, ragged cloud rim, concentric differential-rotation striations, turbulence, core glow) + 320×110 additive diagonal beam (thin core, halo, shimmer, configurable angle/width). Two draw calls.
- Added visibility gating to `update(time, dt, reducedMotion, visible = true)`: `visibleBlend` smoothed with `1−exp(−dt·4.5)`; `group.visible = blend > 0.004`; `ring uIntensity` and `beam uBeamIntensity` multiply by blend. `AbyssCanvas` passes `visible = state.cameraPreset === 'ZENITH'`.
- Config restored to first-version fields/defaults, repositioned for ZENITH:
  `positionX 40, positionY 80.5, positionZ -180, scale 2.4, intensity 1.5, turbulence 0, rotationSpeed 1, coreGlow 1, beamIntensity 1, beamAngle 38, beamWidth 1.05` (final tuned defaults).
- Post-processing restored to first-version look: Bloom intensity 0.45 / luminanceThreshold 0.48 / levels 4, ChromaticAberration 0.0014, fisheye 0.08, ACES exposure 1.08.
- Debug folder `NS Sky Blow-up`: 11 sliders matching first version; positionY range −40..90 (covers +50), scale 0.5..2.4; per-slider reset, persistence and Reset Defaults unchanged.

## ZENITH camera & No Man's Sky-like megastructure composition

Camera: `position [0, 3, 10]`, `target [-12.15, -10.05, -88.8]`, `fov 50`, `roll 0`, `morph 0.2`.

- Camera stays at the same low position on our planet; only the look target tilts slightly downward (forward yaw ≈ −7.0°, pitch ≈ −7.5°) so the local fractal planet fills the lower third of the frame (horizon around ~0.63–0.67 H, near the lower golden section) with terrain filigree visible below, while the sky remains the main stage.
- Ring group at `(40, 80.5, -180)`, scale 2.4 (closer and larger after user tuning), with `intensity 1.5` and `turbulence 0` (smooth rim). It projects far beyond the frame: concentric bands arc steeply at the upper-left while the huge pale core/limb fills most of the sky and is cropped by the top/right edges; the local planet horizon cuts it off across the lower third. The diagonal beam (rotated +38°, width 1.05) slashes down from upper-right toward upper-left across the dome.
- The local planet backdrop stays visible in ZENITH (`subjectGroup`, `atmosphere`, distant ringed bodies hidden; `backdrop.group` untouched) so the viewer feels on their own world looking up at an extremely close megastructure — like No Man's Sky skybox shots — rather than orbiting a small ring.
- HUD sits over dark upper-left sky and dark lower-left terrain: title top-left, CameraBar bottom-left, sound/nav top-right.

## Camera, audio, and state integration

- `CameraPresetId` adds `ZENITH`; `sceneConfig.cameras.ZENITH`; store sectionMap ZENITH→SANCTUM; CameraBar adds `{ id:'ZENITH', code:'CAM_06', label:'ZENITH' }`; wheel sequence ends with ZENITH; debug `CAMERA_PRESETS` includes ZENITH.
- Audio: `PROFILES.ZENITH` (sub 0.8, wind 1.2, carrier 1.05, shimmer 1.9, radRate 1.15, radGain 0.9, master 1.0, reverb 1.3, no fx) and `CAMERA_ORDER` ends with ZENITH so the transition tuning sweep uses the deeper-direction sweep into ZENITH.
- ZENITH isolation in `AbyssCanvas` animate:
  `isZenith = state.cameraPreset === 'ZENITH'`; `subjectGroup.visible = !isZenith`; `atmosphere.group.visible = !isZenith`; fractal planet backdrop stays visible (本星前景); `cosmos.setBodiesVisible(!isZenith)`; `cosmos.update(...)`; `blowup.update(elapsed, dt, reducedMotion, isZenith)`.
- `distantCosmos` gains `setBodiesVisible(visible)` toggling ringed planet and satellite; starfield remains.
- Pointer hover/click handlers short-circuit in ZENITH (no picking hidden steles).

## Verification

- `npx tsc --noEmit`, `npm run build` (dev server stopped), `openspec validate zenith-sky-hero --strict`.
- Playwright screenshots: ZENITH close megastructure cropped top/right with rim reaching local planet horizon + local terrain foreground, diagonal beam over upper sky; BIFURCATION clean; VOID/ARCHIVE unaffected; low-power ZENITH renders.
- Debug: 11 controllers + 11 resets with first-version names; beamIntensity edit persists, per-slider reset restores 1, Reset Defaults clears storage; Cameras includes ZENITH.
- FPS: headless Chromium 1260×696 DPR1 ZENITH ≈ 106 fps; low-power 700×800 renders normally; no console errors.
