# Design

## Architecture

新增单例音频引擎 `lib/audio/abyssAudio.ts`，仅使用原生 Web Audio API，不引入 Tone.js 等依赖。所有节点在首次手势（或首次开启声音的点击）时才构建；构建前不创建/恢复 `AudioContext`。

### Module responsibilities

- `abyssAudio` 单例
  - `init()` / `dispose()`：由 `TopNav` 挂载；幂等处理 React StrictMode 双挂载。负责注册首次手势监听（`pointerdown` / `keydown` / `touchstart`，capture，once 语义）并订阅 `abyssStore` 的 `soundEnabled`、`activeSection`、`cameraPreset`。首次手势若命中 `[data-sound-toggle]` 则忽略，让点击事件按用户意图开启/静音。
  - `attachConfig(config)`：由 `AbyssCanvas` 在创建配置后调用，音频引擎实时读取 `config.audio`（含调试面板修改）。
  - `pulseScroll(amount)`：由 `AbyssCanvas` 的 `onWheel` 在每个滚轮事件中调用（位于 `cameraLocked` 判断之前，确保 LOCK CAM 时仍生效）。
  - 内部 `AudioEngine`：节点图、参数平滑、辐射调度器、tick 定时器。
- `lib/config/sceneConfig.ts`：新增 `audio` 配置块（包含全部可调参数与默认值）。
- `lib/state/abyssStore.ts`：新增 `soundEnabled`（默认 `true`）与 `setSoundEnabled`。
- `components/hud/TopNav.tsx`：导航胶囊内 AXIOM 之后加分隔线与 SOUND 按钮（`data-sound-toggle`、`aria-pressed`、状态点 + `SOUND` 文案），挂载/卸载时调用 `abyssAudio.init()/dispose()`。
- `components/canvas/AbyssCanvas.tsx`：`abyssAudio.attachConfig(config)`；滚轮处理中调用 `abyssAudio.pulseScroll(...)`。
- `lib/three/debugPanel.ts`：新增 Audio 分组，复用现有 `addSlider`（自带 `↺` 重置）与持久化。

## Audio Graph

```
sub voices ─┐
wind bands ─┤
carrier ────┼─> layer buses ─> inputBus ─┬─> dryGain ─────────────────────────────┐
ring static ┤                           │                                          │
shimmer ────┤                           └─> lowpass 480 Q2.1 ─> lowpass 820 Q0.85  │
crackle ────┤                                 ─> lowshelf 170 +7dB ─> wetGain ──────┤
micro ──────┘                                 └─> underwaterConvolver ─> uwRevGain ┤
                                                                            masterGain ─> limiter ─> destination
```

- 空间混响：layer buses 分路送入 `spaceSend` → `spaceConvolver`（程序化衰减噪声脉冲响应）→ `spaceWetGain` → `inputBus`。
- 主输出：`DynamicsCompressorNode`（threshold -8 dB、knee 8、ratio 10、attack 4 ms、release 250 ms）作为限幅器；`masterGain` 负责淡入/淡出与水下增益补偿。
- 默认干声：`dryGain=1, wetGain=0, uwRevGain=0, masterGain=0 → masterVolume`（2.5 s 线性淡入）。进入 AXIOM 时 0.72 s 线性过渡：`dryGain→0, wetGain→0.28, uwRevGain→0.10, masterGain→masterVolume×1.15`。因本声景以 sub 为主，滤波链 + 170 Hz 低架实测约 +10 dB，湿路需按此衰减，避免进入 AXIOM 时音量骤增触发限幅；滤波链本身仍按 skill 参数（480/820 Hz 低通、+7 dB 低架、0.26 比例短混响发送）。

## Layers (AB Hybrid defaults)

| Layer | Synthesis | Key values |
|---|---|---|
| Sub drone | 4 tones × 2 detuned (±0.05 Hz) oscillators with 2nd-harmonic periodic wave, subtle pan, per-tone amp LFO, global swell LFO | tones 43.65(.48) 55(.34) 65.4(.18) 87.3(.12); lfoRate .056/.076/.067/.103 Hz; amp 0.55±0.45; swell 0.049 Hz depth 0.29 |
| Cosmic wind | 5 s stereo pink-noise loop → 3 parallel bandpass bands with slow amp LFOs (0.725±0.275) → bus ×0.16 | 230/560/1020 Hz, Q 0.75/1.15/1.55, LFO 0.048/0.07/0.066 Hz |
| Carrier | 6 sine oscillators with non-negative slow tremolo (0.675±0.325) + ~±3 cent vibrato + pan → bus ×0.09 | 110/173/257/389/601/911 Hz, gains .35/.35/.3/.22/.16/.1, LFO .047–.089 Hz; low-power keeps 4 voices |
| Ring static | Looping noise → bandpass 2100 Hz Q1.65 → gain swelled 0.58 + 0.42·sin(0.68 Hz); slow 0.68 Hz modulation avoids a perceptible 3×/s rustle loop | output ×0.11 × carrierGain × preset |
| Radiation crackle | Pre-rendered pool of bandpass noise bursts (fc log-uniform 1300–6000 Hz, Q 0.9–2.3, decay 0.32–1.65 ms, sharp attack) scheduled with JS lookahead; Poisson gaps + 10 ms dead time; heavy-tailed amplitude + 7% snaps ×1.6; random pan/playbackRate; clusters of 2–8 | base rate 3.8/s, burstiness 0.6, gain slider default 1.0 |
| Micro crackle | 4 s stereo loop buffer (2.5 s low-power) of dense tiny clicks (32–40/s, fc 2500–7200 Hz, decay 0.14–0.64 ms) with wrap-around | micro chain ×0.05 relative to radiation bus |
| Shimmer | 4 sine partials with slow LFOs (0.4±0.4) and pan → bus ×0.015 | 1210/1790/2600/3310 Hz, gains .48/.38/.24/.14, LFO .06–.099 Hz |
| Space reverb | Procedural convolver IR (2.6 s desktop, 1.4 s low-power), return ×(reverbMix×0.5); sends wind .18, carrier .3, radiation .35, shimmer .7 | mix config `reverbMix` |

### Crackle scheduler

- `setInterval` tick (~40 ms). Each tick advances `nextClickAt` while `< now + 0.16 s`.
- Effective rate = `radiationRate × slowDensityWave × preset.radRate × (1 + 1.8 × scrollEnergy) × (lowPower ? 0.85 : 1)`.
- On an event: if `random < burstiness × (0.55 + 0.45 × scrollEnergy) × (0.4 + 0.6 × slowWave)`, schedule cluster `2–8` clicks spaced 6–32 ms (slightly above lookahead allowed) then advance past cluster; otherwise schedule single click and advance by `0.01 s + Exp(rate)`.
- Each click creates short-lived `AudioBufferSourceNode → StereoPannerNode → GainNode → radiationBus`; nodes disconnect on `ended`. Bounded by lookahead horizon; node churn ≈ base rate + micro buffer (continuous, no per-click nodes).

## Reactivity & State Mapping

- **Scroll energy**: `pulseScroll(p)` adds `p × 2.5 × audio.scrollSensitivity` (clamped ≤ 1.2); tick applies exponential decay `exp(-dt / 1.1 s)`. Smoothness comes from decay plus `setTargetAtTime` parameter smoothing.
- **Energy effects**: crackle rate `×(1+1.8E)`, burstiness `+0.35E`, sub `×(1+0.35E)`, carrier `×(1+0.55E)`, shimmer `×(1+0.5E)`, clicks amplitude `×(1+0.35E)`, micro `×(1+1.2E)`.
- **Preset profiles** (smoothed ~2.5/s):
  - VOID: 1 / 1 / 1 / 1 (sub/wind/carrier/shimmer), radRate 1
  - MANDELBROT: 1 / 0.9 / 1.1 / 1.35, radRate 1.15
  - BIFURCATION: 1.1 / 0.9 / 1.25 / 1.1, radRate 1.25
  - ARCHIVE: 0.9 / 0.85 / 0.85 / 0.8, radRate 0.75
  - SINGULARITY: 1.35 / 1.1 / 1.15 / 1.2, radRate 1.4
- **Underwater trigger**: `activeSection === 'AXIOM'` (persists even if the inscription is hidden; corresponds to SINGULARITY). Smooth 0.72 s ramps.

## Config (`sceneConfig.audio`)

```ts
audio: {
  masterVolume: 0.6,
  subGain: 1,
  windGain: 1,
  carrierGain: 1,
  shimmerGain: 1,
  radiationRate: 3.8,
  radiationGain: 1,
  radiationMicroGain: 1,
  radiationBurstiness: 0.6,
  reverbMix: 0.53,
  scrollSensitivity: 1,
}
```

- Debug panel ranges: masterVolume 0–1, layer gains 0–2, radiationRate 0–12, radiationGain 0–1.5, radiationMicroGain 0–2, radiationBurstiness 0–1, reverbMix 0–1, scrollSensitivity 0–2, step 0.01 (rate 0.1).
- Persistence: existing `applyConfigOverrides` deep-validates `audio` numeric keys; saved values load in `AbyssCanvas` before `attachConfig`.

## Lifecycle & Edge Cases

- `init()` idempotent; StrictMode cleanup decrements a refcount and only disposes at zero. Dispose clears tick timer, removes gesture listeners, disconnects nodes, closes context; re-init works.
- `soundEnabled` false before first gesture → gesture handler does nothing; SOUND button click sets true synchronously inside the gesture, triggering start.
- Muting ramps master to 0 over 0.4 s then `ctx.suspend()`; enabling calls `ctx.resume()` and ramps up over 0.8 s. If graph not built, enabling builds and starts with the 2.5 s fade-in.
- `dispose()`/visibility: if tab hidden, `setInterval` throttles; on return scheduler resets `nextClickAt` to `now` if far behind to avoid burst catch-up.
- SSR: module never touches `window` at import time; engine only constructed under client `init()` and only creates `AudioContext` on gesture/click.
- No `AudioContext` support → `init` catches and becomes a no-op; store toggle still works harmlessly.

## Verification

- `npx tsc --noEmit` and `npm run build` succeed.
- Playwright: load page, verify no AudioContext/audio nodes before gesture (via page instrumentation), first pointer click starts audio with no console errors; SOUND toggle updates `aria-pressed` and suspends/resumes; AXIOM section applies underwater and back; scroll wheel while LOCK CAM pulses energy (expose read-only debug state on `window`? avoid; instrument via AudioContext spy in test or inspect `abyssAudio` not global). We can verify functionally through Web Audio spy wrapping `AudioContext.prototype.createOscillator/createBufferSource` counts before/after gestures, wheel, AXIOM, LOCK CAM; and visually via screenshot of nav.
- `/?debug` Audio folder present with reset buttons; values persist across reload; Reset Defaults restores.
- Remove temporary `audio-samples/` and `public/audio-samples/` and confirm no audio asset requests.

## Risks / Trade-offs

- Web Audio node count (~60–90 on desktop) is modest; scheduled clicks are the only recurring allocations and are rate-limited by lookahead. Low-power reduces voices/IR.
- Convolver CPU: shorter IR on low-power; if audible hitches arise, `reverbMix` can be reduced live.
- Gain calibration is subjective; defaults approximate the AB offline sample balance and all layer/level parameters are exposed in the debug Audio folder.
