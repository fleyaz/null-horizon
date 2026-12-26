# Tasks

## 1. Resolution and Frame-Pacing Fix

- [x] 1.1 Reduce composer MSAA from 4× to 2× in `lib/three/postEffects.ts` and keep renderer `antialias: true` for the low-power path.
- [x] 1.2 In `components/canvas/AbyssCanvas.tsx`, change desktop base pixel ratio to `min(devicePixelRatio × 1.25, 2)` with a single fixed rest tier (no automatic desktop downscale); keep low-power bounded tiers `[min(dpr,1.25), 1.0]` and motion scale 0.8.
- [x] 1.3 Keep low-power EMA governor with 5 s startup grace, downshift when frame EMA > 20 ms for >1.5 s, recover when EMA < 18.5 ms for >5 s with a 10 s cooldown; desktop never auto-downgrades at rest.
- [x] 1.4 Throttle stele engraving upload intervals to 1/6 s desktop and set Bloom mip levels to 4; verify desktop rest resolution stays at the supersampled base and idle frame pacing is smooth.

## 2. Verification

- [x] 2.1 Confirm buffer/CSS ratio and FPS at 1440×900 DPR=1 in the preview (expect 1.25 at rest when healthy; no startup downshift in first 5 s; no console errors).
- [x] 2.2 Capture a screenshot to confirm fractal backdrop and additive particles look sharper; run scripted preset-switch sampling to confirm transitions remain smooth.
- [x] 2.3 Run `npx tsc --noEmit` and `npm run build`; confirm hover change files are fully reverted and no active hover change remains.

## Workflow follow-up

- Sync the modified `render-performance` requirements into main specs, archive the change, and commit after user review.
