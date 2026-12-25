# Tasks

## 1. Content Model & KaTeX Dependency

- [x] 1.1 Add `katex` (and types if required) to `package.json` and import `katex/dist/katex.min.css` through the global stylesheet; verify `npm run build` succeeds and `out/` contains KaTeX font assets.
- [x] 1.2 Reshape `lib/data/exhibits.ts`: `formula` as standard KaTeX LaTeX, new `oracle` aphorism (≤15 characters), `detail` long note, `tags`, and `motif` key; rewrite all five formulas and aphorisms; verify every aphorism is ≤15 characters and every formula renders through KaTeX without errors.

## 2. Borderless Floating Stele

- [x] 2.1 Rewrite `components/hud/ExhibitDrawer.tsx` as a borderless floating composition (code + large KaTeX formula + aphorism + minimal ghost controls, faint radial scrim only); verify no card background, border, divider, or backdrop-blur remains and that desktop and narrow layouts do not overlap TopNav or CameraBar.
- [x] 2.2 Add the `[ ? ]` disclosure control revealing `detail` and tags; verify `aria-expanded` toggles, content is hidden by default, and the disclosure resets when the active exhibit changes.
- [x] 2.3 Implement the signal-capture reveal (≤450 ms glitch/scramble + slight opacity/position jitter settling to crisp KaTeX, with cyan scan accent) and suppress glitch under `prefers-reduced-motion`; verify exhibit switches replay it and reduced motion shows no jitter.
- [x] 2.4 Preserve prev/next/close operations and accessible names with focus-visible styling on the minimal ghost controls; verify cycling exhibits, closing to void, and keyboard focus states.

## 3. Motif-Engraved Obsidian Shards

- [x] 3.1 Replace the shared rectangular slab in `lib/three/knowledgeShards.ts` with deterministic irregular chamfered/notched `ExtrudeGeometry` silhouettes per shard (double-sided material) and remap UVs to [0,1]; verify distinct outlines, preserved spiral placement, and working raycast picking.
- [x] 3.2 Implement the five live mathematical motif engravings on canvas textures (Euler rotation, bifurcation tree, stochastic surface, factor lattice, attention geometry) with ~15 fps updates, low-power resolution/frame reduction, and static frame under reduced motion; verify each motif is distinct and animates, and dispose textures/geometries on unmount.
- [x] 3.3 Add slow continuous self-rotation for each shard about its local vertical axis (per-shard speed ~0.10–0.16 rad/s, replacing the yaw wobble; frozen under reduced motion) and expose a focus-frame getter returning world position plus spin-only orientation; verify shards visibly turn with their engraving readable from both faces.
- [x] 3.4 Update the `ARCHIVE` focus anchor in `lib/three/cameraDirector.ts` to use the stele-local frame (camera offset `(-0.4, +0.35, +2.45)`, look offset `(-0.4, 0, 0)` rotated by the spin-only quaternion) so the relative viewing angle to the selected stele stays fixed while the surroundings move; verify the stele holds a steady right-third framing through a full rotation, prev/next and close transitions remain smooth, and reduced motion stays static.
- [x] 3.5 Verify hover tilt/spring, selection highlight, ARCHIVE focus framing, and prev/next/close flow all still work with the new geometry and stele-relative camera.
- [x] 3.6 Optimize the engraving pipeline for frame rate: pre-render static shard layers, disable texture mipmap regeneration, reduce canvas resolution, throttle and round-robin texture updates (≤1 shard redraw per frame), and switch to `MeshStandardMaterial` without transmission; verify measured animation frame rate in VOID and ARCHIVE improves to display refresh (no canvas-texture hitches).

## 4. Visual and Build Verification

- [x] 4.1 Capture stele screenshots for all five exhibits at desktop (`1440×900`) and portrait (`390×844`) sizes; verify legibility, formula fit (especially BSM and Attention), no framed panel, and no HUD overlap.
- [x] 4.2 Verify the three shard motifs/irregular silhouettes and hover/click interaction in the scene, plus reduced-motion and low-power behavior.
- [x] 4.3 Run `npx tsc --noEmit` and `npm run build` with zero errors and confirm console has no runtime errors.

## Workflow follow-up

- Sync the `stele-oracle` delta spec into main specs, archive the change, and commit after user review.
