# Design

## Context

See proposal.md — Why. Desktop rendering goes through `postprocessing`'s `EffectComposer` with HalfFloat buffers; canvas-level MSAA does not apply to offscreen render targets, so geometry edges (steles, wireframes, rings, planet limb) show stair-stepping aliasing. Previously DPR was capped at 1.5 and motion scale 0.75 for performance. `AxiomModal` rendered a full-screen modal card with backdrop and closed via `setSection('SANCTUM')`, which resets the camera to VOID. `CameraBar` had no collapse control. `ExhibitDrawer` used smaller type and other steles in ARCHIVE remained fully visible with their own codes/motifs. No "Shannon" text exists in the codebase; the perceived mismatch came from neighboring steles visible behind the focused one.

## Goals / Non-Goals

**Goals:**
- Remove visible stair-stepping while keeping transitions smooth and adaptive to device performance.
- Make focused-stele formula/aphorism/controls larger and more legible; isolate the active stele visually.
- Allow hiding the camera control panel; keep controls intact when expanded.
- Make AXIOM/SINGULARITY viewable and non-blocking; hiding text must not reset the camera.

**Non-Goals:**
- Changing camera presets/framing, scene composition (well rings, filaments, fractal planet), or exhibit copy.
- Replacing the existing post-processing chain or adding external dependencies.
- Introducing new audio or gameplay features.

## Decisions

### D1. Anti-aliasing
Create the `EffectComposer` with `multisampling: 4` (WebGL2 multisampled render targets; postprocessing resolves them automatically) and set `WebGLRenderer` `antialias: true` so the low-power direct-render path also gets canvas MSAA. Restore planet/halo sphere segments to 96×64 for a smooth horizon silhouette; set bloom mip `levels` to 6; set stele `CanvasTexture.anisotropy = 4` for crisper grazing-angle engravings. No extra postprocessing pass is added.

### D2. Adaptive quality balance
Desktop DPR tiers `[2, 1.5, 1.25, 1.0]`, low-power `[1.25, 1.0]`; caps are deduplicated against the actual `devicePixelRatio` so no-op tiers never cause redundant resizes. Motion-time scale is 0.8 with 160 ms settle debounce. The frame-delta EMA governor steps down a tier after ~1.5 s above ~24 ms at rest; it steps back up only when frame time stays below 14 ms (true high-refresh headroom, never on a 60 Hz vsync-limited display) for 6 s and at least 12 s after the last tier change. This prevents periodic quality oscillation (which read as pulsing brightness) while preserving maximum detail on capable GPUs.

### D2b. Morph particle compositing stability
The Mandelbrot/Logistic particle cloud is additive and can be dimmed when semi-transparent well-ring walls render after it. Transparent sort order varied as rings cycled upward (one ring layer per ~2.2 s), producing a 2–3 s brightness pulse. `points.renderOrder = 10` forces the additive particles to draw after the well rings (still depth-tested against opaque steles/planet), so ring walls can no longer modulate their brightness.

### D3. Collapsible camera bar
`CameraBar` keeps a local `collapsed` state. Expanded header gains a small `−` button (`aria-label="Hide camera controls"`, `aria-expanded=true`); collapsed renders a compact `CAM_0x · LABEL ▸` pill (`aria-label="Show camera controls"`, `aria-expanded=false`) in the same bottom-left corner. All existing buttons/hooks remain mounted when expanded, so camera selection, `LOCK CAM`, dimension fold, and text scramble are unchanged.

### D4. Axiom store and non-modal overlay
Add `axiomOpen: boolean` (default true) and `dismissAxiom()` to `abyssStore`; `setCameraPreset('SINGULARITY')` and `setSection('AXIOM')` set `axiomOpen = true`. `AxiomModal` becomes a `pointer-events-none` overlay rendered over the scene with `open = activeSection === 'AXIOM' && axiomOpen`: borderless typography column on the right (desktop) / upper block (narrow), strong text shadow + faint radial scrim, `[ HIDE ]` button (`pointer-events-auto`) and Escape call `dismissAxiom()` only. The camera/canvas remain fully interactive (scroll/click pass through), so the SINGULARITY scene is visible and usable while the inscription is shown or hidden.

### D5. Archive readability and focus isolation
- `ExhibitDrawer`: desktop width `min(48vw, 700px)`; stronger radial scrim (`0.86 → 0.62 → transparent`); larger code (10px), controls/footer (10px), oracle (`clamp(1.2rem,1.9vw,1.65rem)`), formula buckets (short `clamp(2.6rem,5.2vw,5rem)`, medium `clamp(1.01rem,2.35vw,2.85rem)`, long fallback); BSM and Attention formulas rewritten as two-line `aligned` LaTeX to gain legibility; disable horizontal overflow (`overflow-x-auto` retained as safety).
- `knowledgeShards`: materials become `transparent: true, opacity: 1`. When `activeId` is set, non-active shards lerp opacity to `0.05` and wireframe opacity to 12% while the active stele remains fully opaque; when no exhibit is active they lerp back to 1. Idle texture updates are skipped while an active stele is focused so only the focused stele refreshes. Active engraving tier raised to 512×768 desktop (low-power unchanged 168×252) with cached static layer; idle remains 192×288.
- Stele focus/self-rotation/orbit/rigid camera behaviors unchanged.

## Risks / Trade-offs

- [4× MSAA at DPR 2 increases GPU cost] → Motion scale 0.8 and EMA governor step DPR down under sustained load; measure at rest and during transitions.
- [First focus allocates 512×768 canvas] → Created only after settle and cached; verify no transition hitch and acceptable warm frame time.
- [Axiom overlay over bright fractal areas loses contrast] → Radial scrim + text shadows; verify readability at `1440×900` and use HIDE/Esc to view scene cleanly.
- [Larger formula sizes overflow narrow viewports] → Two-line aligned formulas + responsive clamp; verify `scrollWidth === clientWidth` for all five exhibits at `390×844` and `1440×900`.
- [Dimming transparent stele materials changes sort order] → Depth write remains enabled; verify active stele renders correctly over background and non-active steles are nearly invisible in ARCHIVE and restore in other presets.
