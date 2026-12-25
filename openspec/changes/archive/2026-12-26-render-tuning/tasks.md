# Tasks

## 1. Performance and Transition Frame Pacing

- [x] 1.1 Expose `isTransitioning()` from `lib/three/cameraDirector.ts` (position/target/FOV/roll error thresholds) and apply motion-time render scaling in `AbyssCanvas.tsx` (0.75× pixel ratio while moving with ~160 ms settle debounce, restore on settle) plus desktop base DPR cap ≤ 1.5.
- [x] 1.2 Add a sustained-load quality governor in `AbyssCanvas.tsx` using a frame-delta EMA to step DPR tiers (`[1.5, 1.25, 1.0]` desktop, `[1.25, 1.0]` low-power) down under sustained slow frames and recover gradually at rest.
- [x] 1.3 Reduce rendering cost: set `BloomEffect` mip `levels` to 5 in `postEffects.ts`, reduce fractal planet/halo sphere segments to 72×48, and pause all shard texture redraws/uploads while `motionActive` is true, resuming/refreshing the active stele after settling.
- [x] 1.4 Run a scripted preset-switch measurement (repeated camera switches including ARCHIVE entry/close) capturing rAF frame deltas; record average fps, p95, max and long-frame counts and verify smooth transition pacing with no console errors.

## 2. Stele Visual Quality Upgrade

- [x] 2.1 Implement tiered engraving canvases in `lib/three/knowledgeShards.ts`: lazily created high-resolution (384×576 desktop, 168×252 low-power) texture for the focused stele, idle 192×288 (112×168 low-power), cached high-res static layers, active-first scheduling, ≤1 upload per frame, and no updates during camera transitions.
- [x] 2.2 Improve stele silhouette/material fidelity: raised `ExtrudeGeometry` bevel segments, sharper label/stroke rendering at high-res, and a subtle Fresnel rim highlight on `MeshStandardMaterial` via `onBeforeCompile`; verify focused stele close-up looks visibly crisper and remains readable from both faces.
- [x] 2.3 Verify picking, hover springs, self-rotation, stele-relative ARCHIVE camera, prev/next/close, and reduced-motion behavior all still work after the quality and scheduling changes.

## 3. Visual and Build Verification

- [x] 3.1 Capture screenshots of desktop presets and stele focus close-up plus portrait `390×844`; verify restored original filaments/rings remain visible, vortex composition unchanged, and stele text/motif sharpness improved.
- [x] 3.2 Verify reduced-motion and low-power behavior (filaments frozen/halved, stele lower tier, no console/shader errors) in the preview.
- [x] 3.3 Run `npx tsc --noEmit` and `npm run build`; confirm static export contains KaTeX assets and zero errors.

## Workflow follow-up

- Sync the `render-performance` delta and `stele-oracle` quality addition into main specs, archive the change, and commit after user review.
