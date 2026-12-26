# Design

## Placement and scale

The sky phenomenon is a group at `(-4, -3, -250)` with overall `scale 0.85` (plane 220 world units at scale 1) — behind the existing starfield dome (stars at z ≈ -150…-240) and inside the camera far plane (350). It does not follow the camera; as the camera moves between presets, parallax is minimal but framing changes naturally.

- **Ring disc**: `PlaneGeometry(220, 220)` facing +z, transparent shader material, `depthWrite: false`, `depthTest: true`, `renderOrder = -10` so it is drawn before other transparent effects and occluded by opaque planet/well/steles.
- **Beam**: child plane scaled to ~300 × 80 world units, centered on the ring, rotated around z by `beamAngle` (default −38°, i.e. upper-left → lower-right), offset +2 world units toward the camera, additive blending, `renderOrder = -9`.
- Existing knowledge steles in the foreground provide the tiny scale reference (no human imagery).
- At z=-250 with scale 0.85, the inner bright rim (normalized radius ≈0.52) subtends ~10.5° and the outer striated wall extends to ~22°. In `BIFURCATION` (30° vertical FOV, horizon near −13°) the ring fills ~70–80% of frame height, bottom rim sitting just above the planet horizon and outer walls running off-frame; in `VOID` the sky strip (above the horizon near −16°) shows the lower bright rim/cloud arc on the left plus outer vortex striations, while the planet occludes the core. Placement was tuned from screenshots.

## Ring fragment shader

Inputs: `uTime`, `uIntensity`, `uTurbulence`, `uRotation`, `uCoreGlow`, palette uniforms (`uInk`, `uSignal`, `uStone`, `uStoneLight`), and `OCTAVES` define (desktop 4, low-power 2).

1. Polar coordinates `p = vUv * 2 - 1`, `r = length(p)`, `ang = atan(p.y, p.x)`; discard outside unit circle. Differential swirl: `swirl = ang + rot * (1.4 / (r + 0.18))`.
2. Two FBM fields (`n1`, `n2`) plus two single-octave `vnoise` detail samples are computed in periodic angular coordinates `(cos(swirl), sin(swirl)) * k + r/time offsets` (8–10 noise evaluations total instead of ~35 for performance). They drive the warp, billows, wall clouds and a ragged rim radius `inner` (≈0.52 ± 0.05·turbulence + billow offset). Core mist/cloud are cheap two-tap/one-tap `vnoise`.
3. Tunnel wall striations between `inner` and outer fade:
   - `bandT = (r - inner) / (0.985 - inner)`
   - soft radial lanes + three nested sine/power layers (base phase 58 × 1 / 2.17 / 4.3) plus a faint streak layer, phase-warped by noise with a slight swirl twist → fine concentric/spiral flow lines;
   - cloud noise modulates line brightness;
   - color = dark blue-gray stone base + ink/signal highlights on striations; brightness and alpha fall outward, alpha fades to 0 at `r ≈ 0.99`.
4. Singularity core inside `inner`:
   - smooth mask; milky luminous throat color from ink/signal with slow swirling mist FBM;
   - bright ragged rim band `exp(-((r - inner) / 0.028)^2) * billow` glowing in ink/signal, scaled by `uCoreGlow`;
   - alpha ≈0.92 in core, partly showing deeper sky through subtle mist variation.
5. Subtle inward breathing: brightness wave along `bandCoord` and slow variation in rim thickness; `uTime` stops advancing under reduced motion.

Blending is normal alpha (straight alpha), so the dark wall occludes stars behind the ring while the core glows; bloom picks up the rim/core highlights.

## Beam fragment shader

In beam-local UV: `across = p.y`, `along = p.x`.

- Thin core `exp(-across² / 0.0009)` + halo `0.38·exp(-across² / 0.02)` + wide glow `0.12·exp(-across² / 0.18)`.
- End falloff `1 - smoothstep(0.72, 1, |along|)` so beam tapers before the plane edges.
- Subtle noise flicker along the beam length (slow, no strobing).
- Additive blending; color = mix(signal, ink, 0.78) × `uBeamIntensity`; alpha = shape. Beam width slider scales the `across` distance and halo spread.

## Config (`sceneConfig.skyBlowup`)

```ts
skyBlowup: {
  positionX: -4, positionY: -3, positionZ: -250,
  scale: 0.85,
  intensity: 1,
  turbulence: 1,
  rotationSpeed: 1,
  coreGlow: 1,
  beamIntensity: 1,
  beamAngle: -38, // degrees
  beamWidth: 1,
}
```

- Debug folder `NS Sky Blow-up` with sliders: positionX/Y (−40..40), positionZ (−340..−180), scale (0.5..2), intensity (0..2), turbulence (0..2), rotationSpeed (0..3), coreGlow (0..2), beamIntensity (0..2), beamAngle (−90..90), beamWidth (0.4..2.5). All through existing `addSlider` helper → per-slider `↺`, save on change, Reset Defaults via deep `applyConfigOverrides`.
- `navierStokesBlowup.update(time, dt, reducedMotion)` reads `config.skyBlowup` each frame so debug edits and saved overrides apply live. Position/scale set on group/mesh; uniforms updated; `uTime` accumulates scaled `dt * rotationSpeed` (or uses absolute time offset) and freezes when reducedMotion.
- Low-power: `OCTAVES = 2` via ShaderMaterial `defines` (direct renderer, no postprocessing as before), no additional particles; reduced motion freezes time/uRotation.

## Integration

- `lib/three/navierStokesBlowup.ts` exports `createNavierStokesBlowup(config, isLowPower)` returning `{ group, update, dispose }`, mirroring other scene modules.
- `AbyssCanvas.tsx`: import, create alongside `cosmos`, add to scene group, call `blowup.update(elapsed, dt, reducedMotion)` in animate, dispose on cleanup.
- Debug panel: new folder after Audio.

## Performance

- Lightweight: 2 FBM (4/2 octaves) + 4 single `vnoise` samples per ring pixel; measured headless ring cost in BIFURCATION ≈ 2 fps (43.5 vs 45.7 fps with ring disabled); low-power direct render ~114 fps at 700×800.

- Two transparent quads (ring + beam), 2 draw calls, no geometry updates or per-frame allocations. Fragment shader uses ~3 FBM fields at 3–5 octaves; low-power reduces to 3 octaves. The ring covers a large sky region only in BIFURCATION; elsewhere off-screen/occluded pixels still shade unless depth-tested/culled—the plane is rendered, but fragment cost is bounded by screen coverage.
- Transparent quads are far away; camera motion DPR logic still applies automatically.

## Verification

- `npx tsc --noEmit`, `npm run build`; no console errors; no image/video network requests.
- Playwright screenshots at 1440×900 of VOID, BIFURCATION, MANDELBROT, ARCHIVE, SINGULARITY; confirm ring/beam framing and occlusion; tune position/scale/orientation and shader brightness from screenshots.
- Check reduced-motion emulation freezes animation (uniforms/time or pixel diff between two screenshots), low-power defines compile (resize ≤820), and `/?debug` `NS Sky Blow-up` folder has 11 sliders + 11 resets with live update/persistence/reset.
- `openspec validate sky-blowup --strict`.
