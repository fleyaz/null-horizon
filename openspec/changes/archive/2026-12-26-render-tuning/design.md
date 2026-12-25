# Design

## Context

See proposal.md — Why. `components/canvas/AbyssCanvas.tsx` previously rendered at DPR up to 2 through a `postprocessing` composer (bloom mipmap levels default 8 + chromatic aberration + fisheye), with the full-screen fractal planet shader, looping abyss rings, 720 CPU-updated atmosphere filaments, the Mandelbrot↔Logistic particle manifold, and five engraved steles. Camera transitions previously triggered no render-quality adaptation, and stele engravings were drawn at 192×288 (112×168 low-power) regardless of focus, so the focused stele appeared soft when scaled large. The NS blow-up visual experiment has been reverted; the scene composition remains the previous version.

## Goals / Non-Goals

**Goals:**
- Smooth camera transition pacing (fewer long frames) without changing scene visuals at rest.
- Bound steady-state render cost on high-DPI and low-power displays.
- Sharper focused stele engraving and silhouette with strict texture-upload budgeting.
- Keep `LOCK CAM`, stele interaction, vortex rings, filaments, fractal planet, and Mandelbrot↔Logistic exhibit unchanged.

**Non-Goals:**
- Any NS blow-up visualization or replacing ambient effects (deferred).
- Changing camera preset parameters, exhibit copy, HUD layout, or adding audio.
- Guaranteeing a fixed FPS across all GPUs; measure relative improvement plus budget.

## Decisions

### D1. Transition detection and motion-time render scaling
`cameraDirector` exposes `isTransitioning(): boolean`, true while position/target/FOV/roll error to the damped targets exceeds small thresholds (0.3 units, 0.25 units, 0.6°, 0.6°) and not under reduced motion. `AbyssCanvas` debounces transition end by ~160 ms and temporarily sets effective pixel ratio to `baseDpr * 0.75`, resizing renderer and composer once at boundary, restoring full base DPR when settled.

### D2. DPR cap and sustained-load governor
Base DPR tiers: desktop `[1.5, 1.25, 1.0]`, low-power `[1.25, 1.0]`, initial cap `min(devicePixelRatio, tier[0])`. An EMA of frame delta triggers a tier step-down after ~1.5 s sustained above ~24 ms (at rest only), and recovery after ~4 s healthy below ~18 ms. DPR changes go through `renderer.setPixelRatio` + `renderer.setSize` + `post.setSize`.

### D3. Deferred texture work and pipeline cost
During camera motion `knowledgeShards.update` receives `transitioning = true` and skips all engraving redraws/uploads; on settle the focused stele refreshes first. `BloomEffect` `levels` reduced from default 8 to 5; planet/halo sphere segments reduced from 96×64 to 72×48. Camera/other scene visuals unchanged.

### D4. Tiered stele engraving quality
Idle tier: 192×288 desktop (112×168 low-power), ~10 fps (4 fps low-power), round-robin ≤1 upload per frame. Active tier (ARCHIVE focused): desktop 384×576 (low-power 168×252), lazily created and cached per shard, static layer pre-rendered once per tier, refreshed ~8 fps (3 fps low-power) with active priority and at most one texture upload per frame; material `map`/`emissiveMap` swapped to the active texture after settle. Canvas drawing scales logical 256×384 design space to the tier resolution so labels/strokes are crisp.

### D5. Silhouette and material polish
`ExtrudeGeometry` bevel segments raised 1 → 2, edge threshold 24; `MeshStandardMaterial` gets a cheap Fresnel rim via `onBeforeCompile` fragment injection (`rim = pow(1 - N·V, 3) * signal color * 0.55`) so obsidian edges read sharply without returning to expensive physical/transmission shading.

## Risks / Trade-offs

- [Motion render scale causes slight softness during transitions] → Only while moving plus ~160 ms debounce; full resolution restored at rest.
- [First focus creates high-res canvas/texture] → Created on settle (not during transitions); measured warm runs show max frame ~33 ms; static layer blit is cheap.
- [Governor mis-triggers on heavy but intentional frames] → Uses EMA and only at rest; thresholds 24 ms slow / 18 ms healthy with hysteresis.
- [Fresnel rim shader injection incompatible across three versions] → Uses stable standard-material chunks (`normal_fragment_begin`, `totalEmissiveRadiance`); verify console has no shader errors.
