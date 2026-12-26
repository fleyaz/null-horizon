# Tasks

## 1. Restore first-version sky model

- [x] 1.1 Restore `lib/three/navierStokesBlowup.ts` ring + beam implementation from commit 95fc418, add ZENITH-only visibility fade and reposition to ZENITH frame.
- [x] 1.2 Restore `sceneConfig.skyBlowup` fields/defaults, first-version `NS Sky Blow-up` debug sliders, post-processing defaults (Bloom 0.45/0.48/4, CA 0.0014, fisheye 0.08, exposure 1.08).

## 2. Keep ZENITH camera and isolation

- [x] 2.1 Keep `CAM_06 · ZENITH` camera (golden-section placement, low horizon), CameraBar, wheel sequence, store map, debug Cameras, audio profile/order.
- [x] 2.2 Keep ZENITH isolation (hide well/manifold/shards/atmosphere/ringed bodies; disable hidden shard raycast) and hide sky phenomenon outside ZENITH so BIFURCATION/VOID stay clean.

## 3. Verification and docs

- [x] 3.1 Verify ZENITH ring/beam composition vs first version, BIFURCATION clean, low-power render, debug sliders/persistence/reset, ~120 fps, no console errors.
- [x] 3.2 Typecheck, production build (dev server stopped), restart dev server, validate `openspec validate zenith-sky-hero --strict`.

## 4. Megastructure framing (user feedback)

- [x] 4.1 Hide fractal planet backdrop in ZENITH (no horizon / satellite-stand reading); only starfield + sky phenomenon.
- [x] 4.2 Enlarge and offset ring (scale 1.75, position 35/85/-250, beamAngle 38, beamWidth 1.05) so only a cropped arc/rim + beam are visible, creating megastructure scale; update specs/design/proposal.
- [x] 4.3 Verify ZENITH cropped composition, BIFURCATION clean, low-power, debug sliders/persistence, build and strict validation.

## 5. Close megastructure over local planet (No Man's Sky-like)

- [x] 5.1 Restore fractal planet backdrop in ZENITH as own-planet foreground; tilt ZENITH camera target to [-12.15, -10.05, -88.8] so local horizon sits near the lower golden third with terrain visible.
- [x] 5.2 Keep oversized cropped ring + beam (position 35/85/-250, scale 1.75, beamAngle 38, beamWidth 1.05) looming beyond top/right and descending to horizon; update specs/design/proposal.
- [x] 5.3 Verify ZENITH composition, BIFURCATION clean, low-power, ~106 fps and no console errors; build + strict validation.

## 6. Final user-tuned megastructure config

- [x] 6.1 Apply pasted sceneConfig values as defaults: skyBlowup position (40, 80.5, −180), scale 2.4, intensity 1.5, turbulence 0, beamAngle 38, beamWidth 1.05; widen debug ranges accordingly.
- [x] 6.2 Verify ZENITH ultra-close composition (~117 fps headless, no console errors), sync design/proposal; build + strict validation.

## 7. CAM_01 VOID fine-tuning

- [x] 7.1 Raise VOID target Y −4.6→−4.1 and soften roll −3.5→−2.0 so the upper-right stele/horizon sits lower and clear of the top edge/nav; verify screenshot.
