# Design

## Context

See proposal.md — Why. `components/hud/ExhibitDrawer.tsx` currently renders a fixed right-side `aside` with rounded border, near-opaque `backdrop-blur` panel, divider lines, a monospace formula box, long `summary` paragraph, tag pills, and prev/next footer cards. `lib/data/exhibits.ts` stores `formula` as plain text with ad-hoc notation (`e^(iπ)`, `x_{n+1}`, Unicode Greek). `lib/three/knowledgeShards.ts` builds five identical `BoxGeometry(0.92, 1.42, 0.045)` slabs with a static canvas etching and `EdgesGeometry` outline, placed on a logarithmic spiral with spring hover physics and raycast `pickables`. `lib/three/cameraDirector.ts` currently anchors the `ARCHIVE` focus camera in world space (radial direction from the scene origin + a fixed lateral offset), so a rotating shard would turn away from the camera. `lib/fx/textScramble.ts` provides a text-scramble hook/tool with reduced-motion handling.

## Goals / Non-Goals

**Goals:**
- Oracle-minimal exhibit presentation (code + large KaTeX formula + ≤15-char aphorism + `[ ? ]` disclosure).
- Borderless floating KaTeX stele with signal-capture reveal.
- Irregular, motif-engraved obsidian shards that preserve raycast, hover springs, ARCHIVE camera focus, and low-power/reduced-motion behavior.
- Continuously self-rotating steles plus a stele-relative `ARCHIVE` camera that holds a fixed viewing angle to the selected stele while the rest of the scene moves around it.
- Static export compatibility (`output: 'export'`).

**Non-Goals:**
- Changing camera presets other than the stele-relative `ARCHIVE` focus anchor, `LOCK CAM`, HUD CameraBar/TopNav layout, or shared store contracts.
- Adding new exhibits or editing mathematical correctness of the current five.
- Sound design, keyboard shortcuts beyond existing controls, or new post-processing passes.
- Rewriting the 3D scene lighting or fractal backdrop.

## Decisions

### D1. KaTeX as the formula renderer
Add `katex` dependency and render formulas with `katex.renderToString(latex, { displayMode: true, throwOnError: false, output: 'htmlAndMathml', strict: 'ignore' })`; import KaTeX CSS from a global stylesheet (`app/globals.css` or `app/layout.tsx`) so Next bundles its fonts for static export. MathML output remains for screen readers; set `aria-label` with a readable fallback. Alternative considered: MathJax — heavier runtime and async typesetting; rejected for static, fast loading.

### D2. Exhibit data model
Reshape `Exhibit` to:
- `id`, `code`, `title` (kept for accessibility labels and minimal prev/next affordance)
- `formula: string` — standard KaTeX LaTeX
- `oracle: string` — cold aphorism, enforced by authoring ≤15 characters
- `detail: string` — previous long summary, hidden behind `[ ? ]`
- `tags: string[]` — hidden with `detail`
- `motif: 'euler' | 'bifurcation' | 'stochastic' | 'factors' | 'attention'` — selects the shard engraving

Formulas use display-friendly LaTeX (`\frac`, `\partial`, `\operatorname{softmax}`, `\begin{aligned}` for the two-line Logistic/Mandelbrot conjugate). Drop the old `subtitle` from the default view (title text is still available to aria). Verify the longest formulas (BSM PDE, Attention) fit the stele width using responsive `\displaystyle` scaling.

### D3. Borderless floating stele layout
Replace the framed `aside` with an unframed absolutely positioned composition:
- Desktop: right column vertically centered (`right: clamp(24px, 8vw, 140px)`, `width: min(44vw, 640px)`), avoiding the top-right nav and bottom-left CameraBar.
- Narrow viewports (`< 820px`): upper-middle block (`top: 20%`, `left/right: 20px`, centered) above the bottom CameraBar.
- No border, background panel, divider, or `backdrop-blur`. Use a pseudo-element radial scrim (`radial-gradient` from `rgba(3,5,8,0.72)` to transparent, `pointer-events: none`) plus a soft `text-shadow` on text for legibility over bright planet regions.
- Structure: small mono code line, large KaTeX display (`clamp(1.9rem, 4.2vw, 4rem)` on desktop), aphorism in display/ink, minimal ghost text controls (`PREV` / `NEXT` / `CLOSE` / `[ ? ]`) with focus-visible rings only.
- The `[ ? ]` toggle uses local React state (`aria-expanded`, `aria-controls`) and renders `detail` + tags as a compact floating block without a card; closing/resetting the exhibit resets the disclosure state.

### D4. Signal-capture reveal
Implement `useOracleReveal(activeId)` (or extend `lib/fx/textScramble.ts`) triggered on exhibit change:
- Render the real KaTeX formula underneath; overlay or temporarily apply a short (~320–420 ms) capture sequence: 5–7 frames where the formula text is replaced by a monospace corrupted variant (random operator/glyph substitution from the original LaTeX-like tokens) or the KaTeX layer receives small `translate`/`clip-path` jitter, opacity flicker, and a faint cyan scan line.
- Drive frames with `requestAnimationFrame` timestamps and clean up on unmount/change; final frame is always the crisp KaTeX with identity transform and full opacity.
- `prefers-reduced-motion`: skip scramble/jitter; show final formula immediately (or a single 120 ms opacity fade). Use the existing `prefers-reduced-motion` detection pattern.
- Keep total reveal ≤ 450 ms so rapid prev/next remains responsive; a new switch restarts the sequence.

### D5. Irregular obsidian shard geometry
Replace shared `BoxGeometry` with one `ExtrudeGeometry` per shard built from a deterministic 2D polygon (shape vertices around a 0.92×1.42 bounding box with at least one chamfered corner and one notch; vary seed by index so silhouettes differ). Extrusion depth ~0.06 with small bevel, material `side: THREE.DoubleSide` so the engraved face reads from both sides while the shard turns. Because `ExtrudeGeometry` UVs use raw shape coordinates, remap `uv` attribute to [0,1] using the bounding box so canvas/shader motifs map onto the face. Build `EdgesGeometry` from the new geometry for the existing highlight wireframe. Keep pivot placement, spring hover/lift, `userData.exhibitId`, and `pickables.push(mesh)` so raycasting and ARCHIVE focus keep working.

Add slow continuous self-rotation: each pivot accumulates `spinAngle += spinSpeed * dt` (per-shard deterministic speed around ~0.10–0.16 rad/s) about its local vertical axis, combined with the existing base yaw; the previous small sinusoidal yaw wobble is replaced by this steady turn. `reducedMotion` freezes the spin angle. Spring hover tilt is applied to a child group under the spin pivot so the pivot's quaternion is a pure spin-yaw frame (a tilt applied on the rotating pivot itself would make the slab nod as it turns and break the fixed relative view). Expose a focus-frame getter (e.g. `getShardFocusFrame(id, outPos, outQuat)`) returning the shard's world position (including float/lift) and its spin-only world orientation (base yaw + spin, matching the pivot quaternion, excluding transient spring tilt so camera focus stays stable).

### D6. Live mathematical engraving
Render each motif on an offscreen canvas texture (default 256×384; low-power 128×192) with the existing etching frame/code text plus an animated motif:
- Euler: rotating unit circle, phase vector, trailing points.
- Logistic–Mandelbrot: bifurcation tree / period-doubling branches.
- BSM: stochastic sample paths and contour-like heat surface lines.
- APT: factor loading lattice / regression plane dots.
- Transformer: attention weight matrix and connecting vectors.

Keep per-frame cost low: pre-render the static etching layer (background, strata scratches, code labels, vignette) once per shard to an offscreen canvas and blit it beneath each motif update; draw only the animated motif per update. Use compact 192×288 textures (112×168 on low power) with `LinearFilter` and `generateMipmaps = false` so uploads do not rebuild mipmaps; schedule at most one shard texture redraw per animation frame, oldest-overdue first, giving ~10 fps per shard on desktop and ~4 fps on low power instead of all five uploads in the same frame. Use `MeshStandardMaterial` with `map` + `emissiveMap` (no transmission) for the engraved face. `reducedMotion` renders one static frame. Dispose textures/geometries/materials on unmount.

### D7. Stele-relative ARCHIVE camera
In `cameraDirector.ts`, replace the world-space radial anchor for `ARCHIVE` with a stele-local anchor:
- Local anchor offsets relative to the shard origin: camera `(-0.4, +0.35, +2.45)` and look target `(-0.4, 0, 0)` in the stele's local frame (local `+Z` = engraved face normal / outward from the well, local `+X` = tangent giving the right-third composition, local `+Y` = up).
- Each frame, take the shard's focus frame (position + spin-only quaternion) from `knowledgeShards`, rotate the local offsets by that quaternion, add to the shard world position, and feed the results into the existing damped spherical/yaw/polar and target channels. Because the anchor rotates with the stele, the stele keeps a constant relative viewing angle (face steady in frame) while the camera orbits and the planet/well/other shards move behind it.
- The existing smooth-damped channels absorb the slowly moving anchor (constant lag under steady spin preserves the relative composition); switching exhibits or closing eases from the current frame to the new stele anchor or void via the existing arc transition. Under reduced motion, rotation is frozen and channels snap as before.
- `LOCK CAM` interaction and non-ARCHIVE presets are unchanged.

### D8. Dependency and static export
Add `katex` (and `@types/katex` if needed by TS). Import `katex/dist/katex.min.css` through `app/globals.css`; confirm `npm run build` exports fonts/CSS under `out/`. No server APIs or dynamic imports required; formulas are synchronous.

## Risks / Trade-offs

- [Long formulas overflow narrow stele] → Use `overflow-x: auto` with hidden scrollbar on the formula block, responsive font-size clamp, and `aligned` two-line layout where needed; verify BSM/Attention at 390 px width.
- [Floating text loses contrast over bright fractal/horizon in some ARCHIVE camera states] → Radial scrim + text shadow; verify with bright planet backdrop; adjust scrim opacity if needed.
- [Glitch reveal hurts readability or motion-sensitive users] → Cap duration ~420 ms, final frame crisp, fully suppressed under `prefers-reduced-motion`; no continuous jitter.
- [Irregular geometry UVs/silhouette break picking or arch focus] → Keep mesh pivots and pickables identical; verify hover/click and ARCHIVE close-ups on all five shards.
- [Co-rotating camera makes the background sweep and can feel dizzying] → Keep stele spin slow (~0.10–0.16 rad/s), hold the stele steady in frame for readability, and freeze spin under `prefers-reduced-motion`.
- [Camera anchor lag causes stele drift in frame] → Tune smooth-damp response against spin speed so lag settles to a small constant offset without oscillating; verify visually across a full rotation and after exhibit switches.
- [Canvas texture updates cost frame time on low-end devices] → Throttle to ~15 fps, halve resolution and frame rate on low-power, freeze under reduced motion; dispose resources.
- [KaTeX font assets in static export] → Verify `out/` contains KaTeX fonts after build and formulas render in preview without network.
