# Design

## Profile model

`PROFILES` in `lib/audio/abyssAudio.ts` expands from five scalar weights to:

```ts
interface Profile {
  sub: number;
  wind: number;
  carrier: number;
  shimmer: number;
  radRate: number;
  radGain: number;
  master: number;   // per-view loudness trim
  reverb: number;   // space reverb multiplier
  fx: { mandelbrot: number; bifurcation: number; archive: number; singularity: number };
}
```

All channels are smoothed at ~2.5/s in the 40 ms tick; dedicated-layer gain nodes follow `fx.<view> × audio.viewFxMix`.

| Preset | sub | wind | carrier | shimmer | radRate | radGain | master | reverb | active fx |
|---|---|---|---|---|---|---|---|---|---|
| VOID | 1.0 | 1.1 | 0.9 | 0.75 | 0.9 | 1.0 | 1.0 | 1.0 | none |
| MANDELBROT | 0.75 | 0.9 | 1.15 | 2.3 | 1.35 | 0.9 | 1.9 | 1.35 | mandelbrot 1 |
| BIFURCATION | 1.15 | 0.7 | 1.4 | 0.9 | 1.3 | 1.0 | 0.7 | 0.9 | bifurcation 1 |
| ARCHIVE | 0.6 | 0.3 | 0.45 | 0.35 | 0.45 | 0.55 | 1.45 | 0.45 | archive 1 |
| SINGULARITY | 1.5 | 0.8 | 1.0 | 0.9 | 1.1 | 1.0 | 1.25 | 1.0 | singularity 1 (+ underwater) |

`master` values were calibrated by measuring bed-only RMS/peak per preset (radiation muted) with an AnalyserNode in Playwright: VOID −19.0, MANDELBROT −20.2, BIFURCATION −19.5, ARCHIVE −20.2, SINGULARITY −19.9 dBFS (all within ±1.2 dB; pre-limiter peaks 0.26–0.37). With crackle enabled, burst clusters legitimately add several dB of short-term RMS variance; peak output stays under the limiter.

## Dedicated layers

### MANDELBROT — fractal echoes + crystal partials
- Echo send: `shimmerBus → echoIn (×0.55)`, `radiationBus → echoIn (×0.25)`.
- Network: `echoIn → delayL (235 ms) → panL (-0.7) → echoOut`; `delayL → delayR (353 ms) → panR (+0.7) → echoOut`; `delayR → echoFeedback (0.30) → delayL`.
- `echoOut → mandelbrotFxGain (smoothed fx.mandelbrot × viewFxMix × 0.9) → inputBus`.
- Two extra sine partials 2420 Hz and 3630 Hz with slow LFOs (0.077 / 0.093 Hz) and pan, → `mandelbrotShimmerGain` (fx weight × viewFxMix × 0.018) → `shimmerBus`-equivalent path into `spaceConvolver`/`inputBus`. Low-power keeps one extra partial.

### BIFURCATION — period-doubling pulse
- Scheduler integrated into the 40 ms tick with 0.16 s lookahead. When `pulseWeight = fx.bifurcation × viewFxMix > 0.05`, a cycle starts at the rising edge (`pulseCycleStart`).
- Cycle 20 s: `[0, 8) → 1.2 s`, `[8, 13) → 0.6 s`, `[13, 16.5) → 0.3 s`, `[16.5, 19.5) → 0.15 s`, `[19.5, 20) → rest`. Next pulse advances by the period at its cycle time.
- Each pulse (`firePulse(amp, time)`): `OscillatorNode` sine glides 64 → 44 Hz over 0.18 s (exponentialRamp), gain envelope attack 8 ms / exponential decay ~0.26 s, routed into `pulseFxGain` (smoothed fx × viewFxMix) → `inputBus` + small space-reverb send. Amplitude scales by phase (1.0 / 0.8 / 0.65 / 0.5) to keep fast phases from dominating; base peak ≈ 0.14.
- Nodes disconnect via `onended`.

### ARCHIVE — stone room resonance
- Two sine oscillators at 196.0 Hz and 196.7 Hz (≈0.7 Hz slow beating) → `stoneToneGain` (LFO 0.11 Hz, 0.7 ± 0.25) → lowpass 480 Hz Q0.7 → `stoneFxGain` (fx.archive × viewFxMix × 0.11) → `inputBus`.
- Low-power keeps one oscillator (no beating).
- Combined with low wind/crackle/reverb profile and master trim 1.45, the room feels close and dry.

### SINGULARITY — pressure layer
- Two sine oscillators 30.5 Hz and 36.8 Hz → `pressureToneGain` (LFO 0.07 Hz, 0.65 ± 0.35) → `pressureFxGain` (fx.singularity × viewFxMix × 0.18) → `inputBus`, so the underwater split, lowshelf and reverb process it.
- Low-power keeps one oscillator.

## Camera transition tuning sweep

- `CAMERA_ORDER = ['VOID', 'MANDELBROT', 'BIFURCATION', 'ARCHIVE', 'SINGULARITY']`.
- Tick detects `cameraPreset` changes (initialized `lastPreset` on engine start so no sweep on load). If `ctx.state === 'running'` and `transitionGain > 0`:
  - Direction `down` when index increases, `up` when index decreases.
  - Noise `BufferSource` (reused 2.5 s mono white buffer) → bandpass Q1.3 with exponential frequency ramp: down 1900→420 Hz, up 420→1700 Hz over 0.8 s.
  - Gain envelope: 0.0001 → peak `0.11 × transitionGain` at +0.16 s (linear) → exponential back to 0.0001 at +0.85 s.
  - Soft low thump: sine 58→42 Hz over 0.25 s, peak `0.06 × transitionGain`, decay 0.3 s.
  - Both route into `inputBus` so an active/entering underwater chain processes them. Nodes cleaned on `ended`.

## Stronger scroll coupling

- `pulseScroll(p)`: `scrollEnergy = clamp(scrollEnergy + p × 3.0 × scrollSensitivity, 0, 1.5)`; decay `exp(-dt / 1.4 s)`.
- On each pulse (throttled 85 ms, context running): `fireScrollThump(intensity)` — sine 74→46 Hz over 0.14 s, peak `0.045 + 0.06 × clamp(p / 0.18, 0, 1)` (≈0.045–0.105), exponential decay 0.22 s → `inputBus` + small reverb send.
- Continuous zoom whoosh nodes: looped mono white noise → bandpass Q1.15 → `scrollNoiseGain` → `inputBus` + space send. Tick sets frequency `420 + 2300 × min(E, 1.2)` Hz and gain `0.034 × E` with `setTargetAtTime(0.06)`.
- Energy multipliers:
  - crackle rate `×(1 + 3.2E)`; burst chance `burstiness × (0.55 + 0.65E) × (0.4 + 0.6·slowWave)`; cluster count `2 + floor(3E)` … `8 + floor(6E)` (cap 16).
  - click amplitude `×(1 + 0.6E)`, playbackRate `×(1 + 0.35E)` (brighter/faster clicks).
  - micro `×(1 + 1.8E)`; sub `×(1 + 0.5E)`; carrier `×(1 + 0.8E)`; shimmer `×(1 + 0.7E)`; reverb wet `×(1 + 0.25E)`.
- Works unchanged under LOCK CAM because `AbyssCanvas` calls `pulseScroll` before the lock early-return.

## Config and debug

`sceneConfig.audio` adds:
```ts
viewFxMix: 1,        // 0..2
transitionGain: 1,   // 0..2
```
Audio folder adds two `addSlider` controls after `scrollSensitivity`, preserving per-slider `↺`, persistence and Reset Defaults behavior.

## Verification

- `npx tsc --noEmit`, `npm run build`.
- Playwright + AudioContext spy/AnalyserNode:
  - Measure RMS/peak for VOID, MANDELBROT, BIFURCATION, ARCHIVE, SINGULARITY; adjust `master` until dry views within ±2.5 dB and peaks below clipping; AXIOM stays calibrated.
  - Verify dedicated nodes/behavior: MANDELBROT delay nodes and extra oscillators exist; BIFURCATION fire pulses (buffer/oscillator creation at expected cadence); ARCHIVE stone oscillators running; SINGULARITY pressure layer audible.
  - Verify preset switching schedules sweep BufferSource & thump; no sweep on first gesture or re-click; switching to AXIOM passes through underwater values.
  - Verify strong scroll effect: sources delta during fast wheel vs baseline; whoosh filter frequency/gain change; scroll thump fired; still works under LOCK CAM.
  - Verify `viewFxMix`/`transitionGain` sliders (count = 13, resets = 13), live effect (`viewFxMix=0` mutes aux gains), persistence/reload, per-slider reset and Reset Defaults.
  - Confirm no console errors and no audio network requests.

## Tick robustness

- The 40 ms tick clamps `dt` to 0.25 s so profile smoothing, fx weights and scroll decay still track audio time under main-thread jank.
- `currentFxMix` and the per-view fx weights are smoothed in JS, and the five fx gain nodes are assigned directly (`.value`) each tick; repeatedly retargeting `setTargetAtTime` on the transient-heavy pulse bus was observed to leave a stale scheduled value after leaving BIFURCATION.
- Sub tones use one centered oscillator each instead of opposite-detuned L/R voices (see below) so mono fold-down does not produce a slow 10 s loudness pump.

## Sub drone stability

Sub tones use one centered oscillator each (light pan) instead of two opposite-detuned L/R voices: opposite detunes cancel slowly when stereo folds to mono (every ~10 s), producing a slow loudness pump. Detune-based width is provided by the carrier/shimmer/wind/crackle layers instead.

## Risks / trade-offs

- BIFURCATION pulse adds rhythmic content; amplitude is deliberately low and `viewFxMix` can zero it.
- Added nodes: 2 delay + 2 extra partials + 2 stone + 2 pressure + pulse/scroll transient nodes; still modest, transient nodes disconnect on end, low-power reduces voice counts.
- Continuous scroll whoosh/noise adds CPU-light buffer source; no persistent scheduling beyond existing 40 ms tick.
