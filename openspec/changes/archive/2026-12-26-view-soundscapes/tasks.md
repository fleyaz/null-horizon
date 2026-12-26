# Tasks

## 1. Config and debug controls

- [x] 1.1 Add `viewFxMix` and `transitionGain` to `SceneConfig.audio` defaults and the debug Audio folder sliders (with reset/persistence).

## 2. Per-view profiles and dedicated layers

- [x] 2.1 Expand `PROFILES` with the five-view balance, `radGain`, `master`, `reverb`, and `fx` weights; apply them in the engine tick.
- [x] 2.2 Implement MANDELBROT dedicated layer: stereo ping-pong delay echo on shimmer/crackle and extra crystal partials.
- [x] 2.3 Implement BIFURCATION period-doubling pulse scheduler and soft sub thump voice.
- [x] 2.4 Implement ARCHIVE stone-room resonance layer and SINGULARITY deep pressure layer, with low-power voice reduction.
- [x] 2.5 Implement camera-transition tuning sweep (direction-aware noise sweep + thump) routed through input bus, no trigger on start/same preset.

## 3. Stronger scroll coupling

- [x] 3.1 Replace scroll mapping with stronger energy (clamp 1.5, 3.0× sensitivity, 1.4 s decay), continuous zoom noise whoosh, throttled scroll thump, brighter/denser crackle clusters and stronger layer boosts; keep LOCK CAM behavior.

## 4. Verification

- [x] 4.1 Typecheck and production build pass.
- [x] 4.2 Playwright verification: per-preset RMS/peak calibration, dedicated-layer activity, transition sweep (down/up/no-on-load), strong scroll response with and without LOCK CAM, AXIOM underwater + pressure, debug sliders (13 audio sliders/resets) live + persistence, no console errors.
- [x] 4.3 Update design/spec numbers if calibration differs and validate `openspec validate view-soundscapes --strict`.
