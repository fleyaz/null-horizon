# Tasks

## 1. Anti-Aliasing and Adaptive Quality Balance

- [x] 1.1 Enable 4× multisampling on the `EffectComposer` (`postEffects.ts`) and `antialias: true` on the WebGL renderer for the low-power direct path; restore planet/halo sphere segments to 96×64 and set bloom mip `levels` to 6; verify geometric edges (stele silhouettes, wireframes, rings, planet limb) no longer show obvious stair-stepping in screenshots.
- [x] 1.2 Rebalance quality vs smoothness in `AbyssCanvas.tsx`: desktop DPR tiers `[2, 1.5, 1.25, 1.0]`, low-power `[1.25, 1.0]`, motion scale 0.8, EMA governor stepping down under sustained slow frames and recovering at rest; verify transitions remain smooth and quality adapts without abrupt pops.
- [x] 1.3 Raise focused stele engraving tier to 512×768 desktop with anisotropy 4 and cached static layers; keep ≤1 upload per frame and pause updates during transitions; verify close-up sharpness.
- [x] 1.4 Remove the 2–3 s brightness pulsing of the central Mandelbrot particle cloud: draw morph particles after semi-transparent well rings (`renderOrder = 10`) so ring walls never dim the additive glow, and stabilize the DPR governor (dedupe effective caps, step up only under <14 ms headroom after a 12 s cooldown); verify constant particle brightness at rest and no console errors.

## 2. HUD Controls and Singularity / AXIOM Experience

- [x] 2.1 Add collapse/hide toggling to `CameraBar.tsx` with accessible labels and `aria-expanded`; collapsed state shows a compact active-camera pill that restores the full panel; verify hide/show and existing controls.
- [x] 2.2 Add `axiomOpen` and `dismissAxiom()` to `abyssStore.ts` so hiding the axiom keeps the camera at `SINGULARITY`; `setCameraPreset('SINGULARITY')` / `setSection('AXIOM')` reopen the inscription.
- [x] 2.3 Rewrite `AxiomModal.tsx` as a borderless, non-blocking floating inscription over the singularity scene (no modal backdrop/card); HIDE and Escape dismiss only the inscription while keeping `SINGULARITY`; re-selecting `CAM_05` or `AXIOM` restores it; verify scene remains visible and interactive behind it.

## 3. Archive Readability and Focus Isolation

- [x] 3.1 Enlarge Archive stele typography (formula buckets, oracle, code, controls), widen the desktop column, strengthen the radial scrim, and split BSM/Attention formulas into two-line aligned LaTeX; verify no overflow at `1440×900` and `390×844` across all five exhibits.
- [x] 3.2 Dim non-active steles and wireframes to near-invisible in ARCHIVE and skip idle engraving updates while focused; restore when leaving ARCHIVE; verify background motifs no longer conflict with the active exhibit and active stele remains clear.
- [x] 3.3 Verify previous behaviors still work: shard picking, hover, self-rotation + revolution, stele-relative ARCHIVE camera rigid lock, reduced-motion, `LOCK CAM`, and exhibit navigation.

## 4. Verification

- [x] 4.1 Capture screenshots of VOID/ARCHIVE/AXIOM/HIDE-CameraBar states plus stele close-ups and portrait; verify aliasing improvement, readability, and overlay composition.
- [x] 4.2 Run scripted preset-switch rAF sampling and confirm no regression in transition pacing with MSAA enabled.
- [x] 4.3 Run `npx tsc --noEmit` and `npm run build`; confirm static export contains KaTeX assets and console shows zero errors.

## Workflow follow-up

- Sync delta specs into main specs, archive the change, and commit/push/deploy after user review.
