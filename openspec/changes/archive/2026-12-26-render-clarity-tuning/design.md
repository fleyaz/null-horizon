# Design

## Context

See proposal.md — Why. `lib/three/postEffects.ts` created the composer with `multisampling: 4`. `AbyssCanvas.tsx` computed desktop tiers as `[min(dpr,2), min(dpr,1.5), min(dpr,1.25), min(dpr,1)]` and the EMA governor could step down after 1.5 s above 24 ms starting at `elapsed > 2`, while stepping back up required frame EMA < 14 ms for 6 s — impossible on 60 Hz vsync. On DPR=1 displays `min(dpr, cap)` reduced to 1.0 for every tier, so no supersampling existed at all.

## Goals / Non-Goals

**Goals:**
- Increase perceived sharpness of the fractal backdrop and additive particles without permanently raising frame cost beyond what the GPU can sustain.
- Avoid startup-hitc-induced permanent blur; make the governor recoverable on 60 Hz displays.
- Reduce MSAA bandwidth cost to offset supersampling.

**Non-Goals:**
- Changing scene content, colors, bloom/CA/fisheye values, camera framing, or shaders.
- Adding a user-facing quality selector; the debug panel remains the tuning surface.
- Keeping the reverted hover engraving-response change.

## Decisions

### D1. MSAA 4× → 2× with 1.25× supersampling
`EffectComposer` uses `multisampling: 2`; renderer `antialias: true` remains for the low-power direct path. Desktop base pixel ratio = `min(devicePixelRatio * 1.25, 2)`. For DPR=1 this yields 1.25× internal resolution (e.g., 1440×900 CSS → 1800×1125 buffer); DPR=1.5 → 1.875×; DPR=2 → 2× native. Low-power stays capped at `min(devicePixelRatio, 1.25)`.

### D2. Fixed desktop supersampling; low-power bounded tiers
Desktop exposes a single rest tier `[min(devicePixelRatio × 1.25, 2)]`, so resolution never silently drops while viewing (automatic downgrade was perceived as blur). Motion scale remains 0.8× with 160 ms settle debounce. Low-power viewports keep two bounded caps `[min(dpr, 1.25), 1.0]` with the EMA governor (5 s startup grace, downshift EMA > 20 ms for 1.5 s, recover EMA < 18.5 ms for 5 s with 10 s cooldown).

### D2b. Throttled off-focus texture uploads and bloom levels
Idle and active stele engraving texture redraw/upload intervals are reduced to 1/6 s desktop (low-power unchanged), and Bloom mip levels are set to 4, lowering periodic CPU/GPU work and bloom overdraw so the continuous fractal planet zoom animation stays smooth without reducing render resolution.

### D3. Verification plan
Measure `canvas.width / canvas.clientWidth` after settling (expect 1.25 on DPR=1 headless unless a sustained <37fps situation forces a step down), measure rAF frame pacing during preset switches, and verify that after simulated start (first 5 s) tiers do not drop due to startup compile. Note: the local headless/software renderer is not representative of real GPUs; adaptive tiers protect slower devices by stepping down.

## Risks / Trade-offs

- [1.25× supersampling raises fragment cost ~56%, offsetting MSAA reduction] → Governor steps down to 0.85×/0.7× tiers under sustained slow frames; MSAA halved; verify on preview; if needed, lower bloom levels or base scale further.
- [Startup grace delays detection] → Only 5 s; sustained slow frames still trigger downgrade afterwards.
- [Resolution readback differs on high-DPI monitors] → Base formula is explicit: `min(devicePixelRatio × 1.25, 2)` desktop, `min(devicePixelRatio, 1.25)` low-power; motion scale 0.8; tiers as above.
