import {
  CameraPresetId,
  defaultSceneConfig,
  SceneConfig,
} from '@/lib/config/sceneConfig';
import { abyssStore } from '@/lib/state/abyssStore';

type AudioConfig = SceneConfig['audio'];

interface ViewFxWeights {
  mandelbrot: number;
  bifurcation: number;
  archive: number;
  singularity: number;
}

interface Profile {
  sub: number;
  wind: number;
  carrier: number;
  shimmer: number;
  radRate: number;
  radGain: number;
  master: number;
  reverb: number;
  fx: ViewFxWeights;
}

const NO_FX: ViewFxWeights = {
  mandelbrot: 0,
  bifurcation: 0,
  archive: 0,
  singularity: 0,
};

// Per-view acoustic identities. AXIOM's underwater filtering is applied separately.
const PROFILES: Record<CameraPresetId, Profile> = {
  VOID: {
    sub: 1.0, wind: 1.1, carrier: 0.9, shimmer: 0.75,
    radRate: 0.9, radGain: 1.0, master: 1.0, reverb: 1.0, fx: { ...NO_FX },
  },
  MANDELBROT: {
    sub: 0.75, wind: 0.9, carrier: 1.15, shimmer: 2.3,
    radRate: 1.35, radGain: 0.9, master: 1.9, reverb: 1.35,
    fx: { ...NO_FX, mandelbrot: 1 },
  },
  BIFURCATION: {
    sub: 1.15, wind: 0.7, carrier: 1.4, shimmer: 0.9,
    radRate: 1.3, radGain: 1.0, master: 0.7, reverb: 0.9,
    fx: { ...NO_FX, bifurcation: 1 },
  },
  ARCHIVE: {
    sub: 0.6, wind: 0.3, carrier: 0.45, shimmer: 0.35,
    radRate: 0.45, radGain: 0.55, master: 1.45, reverb: 0.45,
    fx: { ...NO_FX, archive: 1 },
  },
  SINGULARITY: {
    sub: 1.5, wind: 0.8, carrier: 1.0, shimmer: 0.9,
    radRate: 1.1, radGain: 1.0, master: 1.25, reverb: 1.0,
    fx: { ...NO_FX, singularity: 1 },
  },
  // CAM_06 ZENITH: open-sky reveal — lighter sub, brighter shimmer/air, wide reverb.
  ZENITH: {
    sub: 0.8, wind: 1.2, carrier: 1.05, shimmer: 1.9,
    radRate: 1.15, radGain: 0.9, master: 1.0, reverb: 1.3,
    fx: { ...NO_FX },
  },
};

const CAMERA_ORDER: CameraPresetId[] = [
  'VOID',
  'MANDELBROT',
  'BIFURCATION',
  'ARCHIVE',
  'SINGULARITY',
  'ZENITH',
];

// Bifurcation period-doubling cycle: intervals halve 1.2s -> 0.6s -> 0.3s -> 0.15s.
const PULSE_CYCLE_SECONDS = 20;
const PULSE_PHASES = [
  { start: 0, end: 8, period: 1.2, amp: 1.0 },
  { start: 8, end: 13, period: 0.6, amp: 0.8 },
  { start: 13, end: 16.5, period: 0.3, amp: 0.65 },
  { start: 16.5, end: 19.5, period: 0.15, amp: 0.5 },
];

const UNDERWATER_RAMP = 0.72;
const UNDERWATER_MAKEUP = 1.15;
// The sub-heavy bed gains ~+10 dB through the low-pass + 170 Hz shelf chain, so the
// underwater wet path is trimmed to stay near dry RMS instead of clipping the limiter.
const UNDERWATER_WET = 0.28;
const UNDERWATER_REVERB = 0.1;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizePeak(data: Float32Array, peak: number): void {
  let max = 0;
  for (let i = 0; i < data.length; i++) {
    const abs = Math.abs(data[i]);
    if (abs > max) max = abs;
  }
  if (max === 0) return;
  const scale = peak / max;
  for (let i = 0; i < data.length; i++) data[i] *= scale;
}

/**
 * Renders a Geiger-like click: white noise through an RBJ band-pass with an
 * ultra-short attack and sub-2ms exponential decay. Dry broadband burst, no
 * tonal tail.
 */
function renderCrackleData(
  sampleRate: number,
  fc: number,
  q: number,
  decay: number,
  peak: number
): Float32Array {
  const duration = Math.max(decay * 9, 0.0025);
  const length = Math.max(32, Math.ceil(duration * sampleRate));
  const out = new Float32Array(length);

  const w0 = (2 * Math.PI * fc) / sampleRate;
  const alpha = Math.sin(w0) / (2 * q);
  const cosW0 = Math.cos(w0);
  const a0 = 1 + alpha;
  const b0 = alpha / a0;
  const b2 = -alpha / a0;
  const a1 = (-2 * cosW0) / a0;
  const a2 = (1 - alpha) / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  const attack = 0.00012;

  for (let i = 0; i < length; i++) {
    const x = Math.random() * 2 - 1;
    const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    const t = i / sampleRate;
    out[i] = y * (1 - Math.exp(-t / attack)) * Math.exp(-t / decay);
  }
  normalizePeak(out, peak);
  return out;
}

function createClickBuffers(ctx: AudioContext, count: number): AudioBuffer[] {
  const buffers: AudioBuffer[] = [];
  for (let i = 0; i < count; i++) {
    // First few variants are deliberately larger/snappier; the rest fill in the crackle texture.
    const fc = 1300 * Math.pow(6000 / 1300, Math.random());
    const q = 0.9 + Math.random() * 1.4;
    const decay = 0.00032 + Math.random() * 0.00133;
    const data = renderCrackleData(ctx.sampleRate, fc, q, decay, 0.92);
    const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
    buffer.getChannelData(0).set(data);
    buffers.push(buffer);
  }
  return buffers;
}

function createMicroCrackleBuffer(
  ctx: AudioContext,
  seconds: number,
  clicksPerSecond: number
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.ceil(seconds * sr);
  const buffer = ctx.createBuffer(2, length, sr);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  const clicks = Math.floor(seconds * clicksPerSecond);

  for (let c = 0; c < clicks; c++) {
    const start = Math.floor(Math.random() * length);
    const fc = 2500 + Math.random() * 4700;
    const q = 1 + Math.random() * 1.4;
    const decay = 0.00014 + Math.random() * 0.0005;
    const data = renderCrackleData(sr, fc, q, decay, 0.5);
    const amp = 0.1 + 0.9 * Math.pow(Math.random(), 2);
    const pan = Math.random() * 2 - 1;
    const angle = ((pan + 1) * Math.PI) / 4;
    const gl = Math.cos(angle) * amp;
    const gr = Math.sin(angle) * amp;
    for (let i = 0; i < data.length; i++) {
      const idx = (start + i) % length;
      left[idx] += data[i] * gl;
      right[idx] += data[i] * gr;
    }
  }
  return buffer;
}

function createPinkNoiseBuffer(
  ctx: AudioContext,
  seconds: number,
  targetRms: number
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.ceil(seconds * sr);
  const fade = Math.floor(sr * 0.12);
  const genLength = length + fade;
  const buffer = ctx.createBuffer(2, length, sr);

  for (let ch = 0; ch < 2; ch++) {
    const gen = new Float32Array(genLength);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < genLength; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      gen[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
    }
    const out = buffer.getChannelData(ch);
    for (let i = 0; i < fade; i++) {
      const t = i / fade;
      out[i] = gen[i] * t + gen[length + i] * (1 - t);
    }
    for (let i = fade; i < length; i++) out[i] = gen[i];

    let sumSq = 0;
    for (let i = 0; i < length; i++) sumSq += out[i] * out[i];
    const rms = Math.sqrt(sumSq / length) || 1;
    const scale = targetRms / rms;
    for (let i = 0; i < length; i++) out[i] *= scale;
  }
  return buffer;
}

function createWhiteNoiseBuffer(
  ctx: AudioContext,
  seconds: number,
  amplitude: number
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.ceil(seconds * sr);
  const fade = Math.floor(sr * 0.08);
  const genLength = length + fade;
  const buffer = ctx.createBuffer(1, length, sr);
  const gen = new Float32Array(genLength);
  for (let i = 0; i < genLength; i++) gen[i] = (Math.random() * 2 - 1) * amplitude;
  const out = buffer.getChannelData(0);
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    out[i] = gen[i] * t + gen[length + i] * (1 - t);
  }
  for (let i = fade; i < length; i++) out[i] = gen[i];
  return buffer;
}

function createImpulseResponse(
  ctx: AudioContext,
  seconds: number,
  decayPower: number
): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.max(1, Math.ceil(seconds * sr));
  const buffer = ctx.createBuffer(2, length, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decayPower);
    }
  }
  return buffer;
}

interface EngineGraph {
  ctx: AudioContext;
  inputBus: GainNode;
  masterGain: GainNode;
  dryGain: GainNode;
  lowpass: BiquadFilterNode;
  lowpassDeep: BiquadFilterNode;
  bassBoost: BiquadFilterNode;
  wetGain: GainNode;
  uwReverbGain: GainNode;
  subBus: GainNode;
  windBus: GainNode;
  carrierBus: GainNode;
  ringLevel: GainNode;
  shimmerBus: GainNode;
  radiationBus: GainNode;
  microGain: GainNode;
  spaceWetGain: GainNode;
  clickBuffers: AudioBuffer[];
  noiseBuffer: AudioBuffer;
  mandelbrotEchoGain: GainNode;
  fractalShimmerGain: GainNode;
  pulseFxGain: GainNode;
  stoneFxGain: GainNode;
  pressureFxGain: GainNode;
  scrollNoiseFilter: BiquadFilterNode;
  scrollNoiseGain: GainNode;
}

class AudioEngine {
  private graph: EngineGraph | null = null;
  private config: SceneConfig;
  private readonly lowPower: boolean;
  private enabled = false;
  private underwater = false;
  private timer: number | null = null;
  private startedAt = 0;
  private lastTick = 0;
  private nextClickAt = 0;
  private scrollEnergy = 0;
  private lastScrollThumpAt = -Infinity;
  private lastPreset: CameraPresetId = 'VOID';
  private pulseActive = false;
  private pulseCycleStart = 0;
  private nextPulseAt = 0;
  private currentFxMix = 1;
  private readonly current: Profile = {
    ...PROFILES.VOID,
    fx: { ...PROFILES.VOID.fx },
  };
  private readonly lastParams: Record<string, number> = {};
  private disposed = false;

  constructor(config: SceneConfig, lowPower: boolean) {
    this.config = config;
    this.lowPower = lowPower;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio API unavailable');
    this.graph = this.buildGraph(new Ctor());
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setConfig(config: SceneConfig): void {
    this.config = config;
  }

  start(fadeSeconds: number): void {
    const g = this.graph;
    if (!g) return;
    const ctx = g.ctx;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    this.startedAt = now;
    this.lastTick = now;
    this.enabled = true;
    this.underwater = abyssStore.getState().activeSection === 'AXIOM';
    if (this.underwater) {
      g.dryGain.gain.value = 0;
      g.wetGain.gain.value = UNDERWATER_WET;
      g.uwReverbGain.gain.value = UNDERWATER_REVERB;
    } else {
      g.dryGain.gain.value = 1;
      g.wetGain.gain.value = 0;
      g.uwReverbGain.gain.value = 0;
    }
    const target = this.masterTarget();
    g.masterGain.gain.cancelScheduledValues(now);
    g.masterGain.gain.setValueAtTime(0.0001, now);
    g.masterGain.gain.linearRampToValueAtTime(target, now + Math.max(0.1, fadeSeconds));
    this.lastParams.master = target;
    this.nextClickAt = now + 0.35;
    this.lastPreset = abyssStore.getState().cameraPreset;
    this.pulseActive = false;
    this.pulseCycleStart = 0;
    this.nextPulseAt = 0;
    this.currentFxMix = this.config.audio.viewFxMix;
    this.timer = window.setInterval(() => this.tick(), 40);
    this.tick();
  }

  mute(): void {
    const g = this.graph;
    if (!g || !this.enabled) return;
    this.enabled = false;
    const now = g.ctx.currentTime;
    g.masterGain.gain.cancelScheduledValues(now);
    g.masterGain.gain.setValueAtTime(g.masterGain.gain.value, now);
    g.masterGain.gain.linearRampToValueAtTime(0, now + 0.4);
    this.lastParams.master = 0;
    window.setTimeout(() => {
      if (this.disposed || this.enabled) return;
      if (g.ctx.state === 'running') void g.ctx.suspend().catch(() => {});
    }, 480);
  }

  unmute(): void {
    const g = this.graph;
    if (!g || this.enabled) return;
    this.enabled = true;
    if (g.ctx.state === 'suspended') {
      void g.ctx.resume().catch(() => {});
    }
    const now = g.ctx.currentTime;
    const target = this.masterTarget();
    g.masterGain.gain.cancelScheduledValues(now);
    g.masterGain.gain.setValueAtTime(g.masterGain.gain.value, now);
    g.masterGain.gain.linearRampToValueAtTime(target, now + 0.8);
    this.lastParams.master = target;
  }

  pulseScroll(amount: number): void {
    const g = this.graph;
    if (!g || !this.enabled) return;
    const cfg = this.config.audio;
    this.scrollEnergy = clamp(
      this.scrollEnergy + amount * cfg.scrollSensitivity * 3.0,
      0,
      1.5
    );
    if (g.ctx.state !== 'running') return;
    const now = g.ctx.currentTime;
    if (now - this.lastScrollThumpAt > 0.085) {
      this.lastScrollThumpAt = now;
      const intensity = clamp(amount / 0.18, 0, 1);
      this.fireScrollThump(intensity, now + 0.004);
    }
  }

  dispose(): void {
    this.disposed = true;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    const ctx = this.graph?.ctx;
    this.graph = null;
    if (ctx) {
      if (ctx.state !== 'closed') void ctx.close().catch(() => {});
    }
  }

  private masterTarget(): number {
    const cfg = this.config.audio;
    return clamp(
      cfg.masterVolume * this.current.master * (this.underwater ? UNDERWATER_MAKEUP : 1),
      0,
      1.5
    );
  }

  private setParam(
    key: string,
    param: AudioParam,
    value: number,
    now: number,
    timeConstant: number
  ): void {
    const prev = this.lastParams[key];
    if (prev !== undefined && Math.abs(prev - value) < 0.001) return;
    this.lastParams[key] = value;
    param.setTargetAtTime(value, now, timeConstant);
  }

  private setUnderwater(on: boolean, now: number): void {
    const g = this.graph;
    if (!g) return;
    this.underwater = on;
    const ramp = (param: AudioParam, value: number) => {
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(value, now + UNDERWATER_RAMP);
    };
    ramp(g.dryGain.gain, on ? 0 : 1);
    ramp(g.wetGain.gain, on ? UNDERWATER_WET : 0);
    ramp(g.uwReverbGain.gain, on ? UNDERWATER_REVERB : 0);
    if (this.enabled) {
      const target = this.masterTarget();
      ramp(g.masterGain.gain, target);
      this.lastParams.master = target;
    }
  }

  private tick(): void {
    const g = this.graph;
    if (!g || this.disposed) return;
    const ctx = g.ctx;
    const now = ctx.currentTime;
    // Allow larger tick gaps under main-thread jank so smoothing/decay still track audio time.
    const dt = this.lastTick === 0 ? 0.04 : clamp(now - this.lastTick, 0.005, 0.25);
    this.lastTick = now;

    this.scrollEnergy *= Math.exp(-dt / 1.4);
    if (this.scrollEnergy < 0.001) this.scrollEnergy = 0;
    const energy = this.scrollEnergy;

    const state = abyssStore.getState();
    const underwaterNow = state.activeSection === 'AXIOM';
    if (underwaterNow !== this.underwater) this.setUnderwater(underwaterNow, now);

    // Tuning sweep on camera change (never on engine start or re-selecting same preset).
    if (state.cameraPreset !== this.lastPreset) {
      const previous = this.lastPreset;
      this.lastPreset = state.cameraPreset;
      if (ctx.state === 'running' && this.enabled) {
        const delta =
          CAMERA_ORDER.indexOf(state.cameraPreset) - CAMERA_ORDER.indexOf(previous);
        if (delta !== 0) this.fireTransitionSweep(delta > 0, now);
      }
    }

    const profile = PROFILES[state.cameraPreset];
    const k = 1 - Math.exp(-dt * 2.5);
    this.current.sub += (profile.sub - this.current.sub) * k;
    this.current.wind += (profile.wind - this.current.wind) * k;
    this.current.carrier += (profile.carrier - this.current.carrier) * k;
    this.current.shimmer += (profile.shimmer - this.current.shimmer) * k;
    this.current.radRate += (profile.radRate - this.current.radRate) * k;
    this.current.radGain += (profile.radGain - this.current.radGain) * k;
    this.current.master += (profile.master - this.current.master) * k;
    this.current.reverb += (profile.reverb - this.current.reverb) * k;
    this.current.fx.mandelbrot +=
      (profile.fx.mandelbrot - this.current.fx.mandelbrot) * k;
    this.current.fx.bifurcation +=
      (profile.fx.bifurcation - this.current.fx.bifurcation) * k;
    this.current.fx.archive += (profile.fx.archive - this.current.fx.archive) * k;
    this.current.fx.singularity +=
      (profile.fx.singularity - this.current.fx.singularity) * k;

    const cfg = this.config.audio;
    this.currentFxMix += (cfg.viewFxMix - this.currentFxMix) * k;
    const fxMix = this.currentFxMix;
    if (this.enabled) {
      this.setParam('master', g.masterGain.gain, this.masterTarget(), now, 0.15);
    }
    this.setParam(
      'sub',
      g.subBus.gain,
      cfg.subGain * this.current.sub * (1 + 0.5 * energy),
      now,
      0.08
    );
    this.setParam(
      'wind',
      g.windBus.gain,
      cfg.windGain * this.current.wind * (1 + 0.25 * energy) * 0.16,
      now,
      0.08
    );
    this.setParam(
      'carrier',
      g.carrierBus.gain,
      cfg.carrierGain * this.current.carrier * (1 + 0.8 * energy) * 0.09,
      now,
      0.08
    );
    this.setParam(
      'ring',
      g.ringLevel.gain,
      cfg.carrierGain * this.current.carrier * (1 + 0.65 * energy) * 0.11,
      now,
      0.08
    );
    this.setParam(
      'shimmer',
      g.shimmerBus.gain,
      cfg.shimmerGain * this.current.shimmer * (1 + 0.7 * energy) * 0.015,
      now,
      0.08
    );
    this.setParam(
      'reverb',
      g.spaceWetGain.gain,
      cfg.reverbMix * 0.5 * this.current.reverb * (1 + 0.25 * energy),
      now,
      0.12
    );
    this.setParam(
      'micro',
      g.microGain.gain,
      cfg.radiationMicroGain * 0.05 * (1 + 1.8 * energy),
      now,
      0.08
    );
    this.setParam(
      'radLevel',
      g.radiationBus.gain,
      cfg.radiationGain * this.current.radGain,
      now,
      0.08
    );

    // Dedicated per-view layers follow fx weight × viewFxMix. Both are smoothed
    // in JS above, so set the gains directly (repeated setTargetAtTime retargeting
    // on transient-heavy buses can leave a stale scheduled value behind).
    g.mandelbrotEchoGain.gain.value = this.current.fx.mandelbrot * fxMix * 0.9;
    g.fractalShimmerGain.gain.value = this.current.fx.mandelbrot * fxMix * 0.045;
    g.pulseFxGain.gain.value = this.current.fx.bifurcation * fxMix * 0.95;
    g.stoneFxGain.gain.value = this.current.fx.archive * fxMix * 0.11;
    g.pressureFxGain.gain.value = this.current.fx.singularity * fxMix * 0.18;

    // Scroll-driven zoom whoosh: pitch and level rise with wheel energy.
    const whooshDrive = Math.min(energy, 1.2);
    this.setParam(
      'scrollFreq',
      g.scrollNoiseFilter.frequency,
      420 + 2300 * whooshDrive,
      now,
      0.07
    );
    this.setParam('scrollGain', g.scrollNoiseGain.gain, 0.034 * energy, now, 0.06);

    if (ctx.state === 'running') {
      this.scheduleClicks(now, energy, cfg);
      this.schedulePulses(now, fxMix);
    }
  }

  private scheduleClicks(now: number, energy: number, cfg: AudioConfig): void {
    const g = this.graph;
    if (!g || g.clickBuffers.length === 0) return;
    if (this.nextClickAt < now - 0.2) this.nextClickAt = now + 0.01;
    const horizon = now + 0.16;
    const slowWave = 0.55 + 0.45 * Math.sin((now - this.startedAt) * 0.13 + 1.3);
    const baseRate = Math.max(
      0.05,
      cfg.radiationRate *
        this.current.radRate *
        (1 + 3.2 * energy) *
        slowWave *
        (this.lowPower ? 0.85 : 1)
    );

    let guard = 0;
    while (this.nextClickAt < horizon && guard++ < 64) {
      const t = this.nextClickAt;
      const burstChance =
        cfg.radiationBurstiness * (0.55 + 0.65 * energy) * (0.4 + 0.6 * slowWave);
      const gap = () => 0.01 + -Math.log(1 - Math.random()) / baseRate;

      if (Math.random() < burstChance) {
        const minCount = 2 + Math.floor(3 * energy);
        const maxCount = Math.min(16, 8 + Math.floor(6 * energy));
        const count =
          minCount + Math.floor(Math.random() * (maxCount - minCount + 1));
        let ct = Math.max(t, now + 0.004);
        for (let i = 0; i < count; i++) {
          this.fireClick(ct, energy);
          ct += 0.006 + Math.random() * 0.026;
        }
        this.nextClickAt = Math.max(ct, t + 0.02) + gap();
      } else {
        this.fireClick(Math.max(t, now + 0.004), energy);
        this.nextClickAt = t + gap();
      }
    }
  }

  private fireClick(time: number, energy: number): void {
    const g = this.graph;
    if (!g) return;
    const ctx = g.ctx;
    const buffer = g.clickBuffers[Math.floor(Math.random() * g.clickBuffers.length)];
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value =
      (0.82 + Math.random() * 0.42) * (1 + 0.35 * energy);

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.random() * 1.7 - 0.85;

    const amp = ctx.createGain();
    const snap = Math.random() < 0.07 ? 1.6 : 1;
    amp.gain.value =
      (0.045 + 0.21 * Math.pow(Math.random(), 1.8)) * snap * (1 + 0.6 * energy);

    source.connect(panner);
    panner.connect(amp);
    amp.connect(g.radiationBus);
    source.onended = () => {
      source.disconnect();
      panner.disconnect();
      amp.disconnect();
    };
    const startAt = Math.max(time, ctx.currentTime + 0.002);
    source.start(startAt);
    source.stop(startAt + buffer.duration / source.playbackRate.value + 0.02);
  }

  private schedulePulses(now: number, fxMix: number): void {
    const g = this.graph;
    if (!g) return;
    const weight = this.current.fx.bifurcation * fxMix;
    if (weight <= 0.02) {
      this.pulseActive = false;
      this.nextPulseAt = 0;
      return;
    }
    if (!this.pulseActive) {
      this.pulseActive = true;
      this.pulseCycleStart = now;
      this.nextPulseAt = now + 0.25;
    }
    const horizon = now + 0.16;
    let guard = 0;
    while (this.nextPulseAt < horizon && guard++ < 12) {
      const cycleT =
        ((((this.nextPulseAt - this.pulseCycleStart) % PULSE_CYCLE_SECONDS) +
          PULSE_CYCLE_SECONDS) %
          PULSE_CYCLE_SECONDS);
      const phase = PULSE_PHASES.find((p) => cycleT >= p.start && cycleT < p.end);
      if (!phase) {
        const cycleIndex = Math.floor(
          (this.nextPulseAt - this.pulseCycleStart) / PULSE_CYCLE_SECONDS
        );
        this.nextPulseAt =
          this.pulseCycleStart + (cycleIndex + 1) * PULSE_CYCLE_SECONDS;
        continue;
      }
      this.firePulse(0.14 * phase.amp, Math.max(this.nextPulseAt, now + 0.004));
      this.nextPulseAt += phase.period;
    }
  }

  private firePulse(amp: number, time: number): void {
    const g = this.graph;
    if (!g) return;
    const ctx = g.ctx;
    const t = Math.max(time, ctx.currentTime + 0.002);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(64, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.18);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(env);
    env.connect(g.pulseFxGain);
    osc.start(t);
    osc.stop(t + 0.32);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  private fireScrollThump(intensity: number, time: number): void {
    const g = this.graph;
    if (!g) return;
    const ctx = g.ctx;
    const t = Math.max(time, ctx.currentTime + 0.002);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(74, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.14);
    const env = ctx.createGain();
    const peak = 0.045 + 0.06 * clamp(intensity, 0, 1);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(env);
    env.connect(g.inputBus);
    osc.start(t);
    osc.stop(t + 0.26);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }

  private fireTransitionSweep(down: boolean, time: number): void {
    const g = this.graph;
    if (!g) return;
    const level = this.config.audio.transitionGain;
    if (level <= 0.001) return;
    const ctx = g.ctx;
    const t = Math.max(time, ctx.currentTime + 0.005);

    const src = ctx.createBufferSource();
    src.buffer = g.noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.3;
    const f0 = down ? 1900 : 420;
    const f1 = down ? 420 : 1700;
    filter.frequency.setValueAtTime(f0, t);
    filter.frequency.exponentialRampToValueAtTime(f1, t + 0.8);
    const env = ctx.createGain();
    const peak = 0.11 * level;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    src.connect(filter);
    filter.connect(env);
    env.connect(g.inputBus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + 0.95);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      env.disconnect();
    };

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(58, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.25);
    const thumpEnv = ctx.createGain();
    const thumpPeak = 0.06 * level;
    thumpEnv.gain.setValueAtTime(0.0001, t);
    thumpEnv.gain.linearRampToValueAtTime(thumpPeak, t + 0.01);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    osc.connect(thumpEnv);
    thumpEnv.connect(g.inputBus);
    osc.start(t);
    osc.stop(t + 0.36);
    osc.onended = () => {
      osc.disconnect();
      thumpEnv.disconnect();
    };
  }

  private buildGraph(ctx: AudioContext): EngineGraph {
    const now = ctx.currentTime;
    const startOsc = (osc: OscillatorNode, _rate: number) => {
      osc.start(now);
    };
    const lfoTo = (
      param: AudioParam,
      rate: number,
      depth: number,
      base: number | null
    ): OscillatorNode => {
      if (base !== null) param.value = base;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = rate;
      const depthGain = ctx.createGain();
      depthGain.gain.value = depth;
      osc.connect(depthGain);
      depthGain.connect(param);
      startOsc(osc, rate);
      return osc;
    };
    const noiseBuffer = createWhiteNoiseBuffer(ctx, this.lowPower ? 1.8 : 2.5, 0.5);

    // Master chain: input bus -> dry / underwater split -> masterGain -> limiter -> destination.
    const inputBus = ctx.createGain();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 1;
    inputBus.connect(dryGain);
    dryGain.connect(masterGain);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 480;
    lowpass.Q.value = 2.1;

    const lowpassDeep = ctx.createBiquadFilter();
    lowpassDeep.type = 'lowpass';
    lowpassDeep.frequency.value = 820;
    lowpassDeep.Q.value = 0.85;

    const bassBoost = ctx.createBiquadFilter();
    bassBoost.type = 'lowshelf';
    bassBoost.frequency.value = 170;
    bassBoost.gain.value = 7;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0;
    inputBus.connect(lowpass);
    lowpass.connect(lowpassDeep);
    lowpassDeep.connect(bassBoost);
    bassBoost.connect(wetGain);
    wetGain.connect(masterGain);

    const uwConvolver = ctx.createConvolver();
    uwConvolver.buffer = createImpulseResponse(ctx, 0.68, 2.4);
    const uwReverbGain = ctx.createGain();
    uwReverbGain.gain.value = 0;
    bassBoost.connect(uwConvolver);
    uwConvolver.connect(uwReverbGain);
    uwReverbGain.connect(masterGain);

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 8;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.25;
    masterGain.connect(limiter);
    limiter.connect(ctx.destination);

    // Spatial reverb return (inside the dry/underwater split via inputBus).
    const spaceConvolver = ctx.createConvolver();
    spaceConvolver.buffer = createImpulseResponse(ctx, this.lowPower ? 1.4 : 2.6, 2.8);
    const spaceWetGain = ctx.createGain();
    spaceWetGain.gain.value = this.config.audio.reverbMix * 0.5;
    spaceConvolver.connect(spaceWetGain);
    spaceWetGain.connect(inputBus);

    // --- Sub drone cluster ---
    const subBus = ctx.createGain();
    subBus.connect(inputBus);
    const subSwell = ctx.createGain();
    subSwell.gain.value = 0.855;
    lfoTo(subSwell.gain, 0.049, 0.145, 0.855);
    subSwell.connect(subBus);

    const subWave = ctx.createPeriodicWave(
      new Float32Array([0, 0, 0]),
      new Float32Array([0, 1, 0.16]),
      { disableNormalization: false }
    );
    const subTones = [
      { f: 43.65, g: 0.48, lfo: 0.056, pan: -0.12 },
      { f: 55.0, g: 0.34, lfo: 0.076, pan: 0.14 },
      { f: 65.4, g: 0.18, lfo: 0.067, pan: -0.06 },
      { f: 87.3, g: 0.12, lfo: 0.103, pan: 0.1 },
    ];
    // One oscillator per sub tone (centered, light pan) avoids the slow mono
    // cancellation that two opposite detuned L/R voices produce when folded down.
    for (const tone of subTones) {
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(subWave);
      osc.frequency.value = tone.f;
      const amp = ctx.createGain();
      amp.gain.value = tone.g * 0.6;
      lfoTo(amp.gain, tone.lfo, tone.g * 0.4, tone.g * 0.6);
      const panner = ctx.createStereoPanner();
      panner.pan.value = tone.pan;
      osc.connect(amp);
      amp.connect(panner);
      panner.connect(subSwell);
      startOsc(osc, tone.f);
    }

    // --- Cosmic wind (pink noise bands) ---
    const windBus = ctx.createGain();
    windBus.connect(inputBus);
    const windSend = ctx.createGain();
    windSend.gain.value = 0.18;
    windBus.connect(windSend);
    windSend.connect(spaceConvolver);

    const pink = ctx.createBufferSource();
    pink.buffer = createPinkNoiseBuffer(ctx, this.lowPower ? 3.2 : 5, 0.16);
    pink.loop = true;
    pink.start(now);

    const windBands = [
      { fc: 230, q: 0.75, gain: 0.95, lfo: 0.048 },
      { fc: 560, q: 1.15, gain: 0.62, lfo: 0.07 },
      { fc: 1020, q: 1.55, gain: 0.32, lfo: 0.066 },
    ];
    for (const band of windBands) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = band.fc;
      filter.Q.value = band.q;
      const gain = ctx.createGain();
      gain.gain.value = band.gain * 0.725;
      lfoTo(gain.gain, band.lfo, band.gain * 0.275, band.gain * 0.725);
      pink.connect(filter);
      filter.connect(gain);
      gain.connect(windBus);
    }

    // --- Inharmonic electronic carrier ---
    const carrierBus = ctx.createGain();
    carrierBus.connect(inputBus);
    const carrierSend = ctx.createGain();
    carrierSend.gain.value = 0.3;
    carrierBus.connect(carrierSend);
    carrierSend.connect(spaceConvolver);

    const carrierTones = [
      { f: 110, g: 0.35, lfo: 0.051, vib: 0.071, pan: -0.45 },
      { f: 173, g: 0.35, lfo: 0.075, vib: 0.061, pan: 0.4 },
      { f: 257, g: 0.3, lfo: 0.063, vib: 0.083, pan: -0.15 },
      { f: 389, g: 0.22, lfo: 0.089, vib: 0.049, pan: 0.25 },
      { f: 601, g: 0.16, lfo: 0.067, vib: 0.073, pan: -0.35 },
      { f: 911, g: 0.1, lfo: 0.047, vib: 0.091, pan: 0.35 },
    ];
    const carrierCount = this.lowPower ? 4 : carrierTones.length;
    for (let i = 0; i < carrierCount; i++) {
      const tone = carrierTones[i];
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = tone.f;
      const amp = ctx.createGain();
      amp.gain.value = tone.g * 0.675;
      lfoTo(amp.gain, tone.lfo, tone.g * 0.325, tone.g * 0.675);
      lfoTo(osc.detune, tone.vib, 3.1, 0);
      const panner = ctx.createStereoPanner();
      panner.pan.value = tone.pan;
      osc.connect(amp);
      amp.connect(panner);
      panner.connect(carrierBus);
      startOsc(osc, tone.f);
    }

    // Ring-modulated static: band-limited noise swelled slowly (~0.7Hz).
    const ringNoise = ctx.createBufferSource();
    ringNoise.buffer = noiseBuffer;
    ringNoise.loop = true;
    ringNoise.start(now);
    const ringFilter = ctx.createBiquadFilter();
    ringFilter.type = 'bandpass';
    ringFilter.frequency.value = 2100;
    ringFilter.Q.value = 1.65;
    const ringGain = ctx.createGain();
    ringGain.gain.value = 0.5;
    const ringOsc = ctx.createOscillator();
    // Slow static swell (~0.7Hz) instead of the 3.8Hz offline audition flutter,
    // which read as a repeating 3x/second rustle.
    ringOsc.type = 'sine';
    ringOsc.frequency.value = 0.68;
    const ringDepth = ctx.createGain();
    ringDepth.gain.value = 0.42;
    ringOsc.connect(ringDepth);
    ringDepth.connect(ringGain.gain);
    startOsc(ringOsc, 0.68);
    const ringLevel = ctx.createGain();
    ringLevel.gain.value = 0.55;
    ringNoise.connect(ringFilter);
    ringFilter.connect(ringGain);
    ringGain.connect(ringLevel);
    ringLevel.connect(inputBus);

    // --- High shimmer partials ---
    const shimmerBus = ctx.createGain();
    shimmerBus.connect(inputBus);
    const shimmerSend = ctx.createGain();
    shimmerSend.gain.value = 0.7;
    shimmerBus.connect(shimmerSend);
    shimmerSend.connect(spaceConvolver);

    const shimmerPartials = [
      { f: 1210, g: 0.48, lfo: 0.061, pan: -0.48 },
      { f: 1790, g: 0.38, lfo: 0.086, pan: 0.48 },
      { f: 2600, g: 0.24, lfo: 0.06, pan: -0.2 },
      { f: 3310, g: 0.14, lfo: 0.099, pan: 0.32 },
    ];
    const shimmerCount = this.lowPower ? 3 : shimmerPartials.length;
    for (let i = 0; i < shimmerCount; i++) {
      const partial = shimmerPartials[i];
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = partial.f;
      const amp = ctx.createGain();
      amp.gain.value = partial.g * 0.4;
      lfoTo(amp.gain, partial.lfo, partial.g * 0.4, partial.g * 0.4);
      const panner = ctx.createStereoPanner();
      panner.pan.value = partial.pan;
      osc.connect(amp);
      amp.connect(panner);
      panner.connect(shimmerBus);
      startOsc(osc, partial.f);
    }

    // --- Radiation crackle + micro dust ---
    const radiationBus = ctx.createGain();
    radiationBus.gain.value = this.config.audio.radiationGain;
    radiationBus.connect(inputBus);
    const radiationSend = ctx.createGain();
    radiationSend.gain.value = 0.35;
    radiationBus.connect(radiationSend);
    radiationSend.connect(spaceConvolver);

    const microGain = ctx.createGain();
    microGain.gain.value = this.config.audio.radiationMicroGain * 0.05;
    const micro = ctx.createBufferSource();
    micro.buffer = createMicroCrackleBuffer(
      ctx,
      this.lowPower ? 2.5 : 4,
      this.lowPower ? 32 : 40
    );
    micro.loop = true;
    micro.connect(microGain);
    microGain.connect(radiationBus);
    micro.start(now);

    const clickBuffers = createClickBuffers(ctx, this.lowPower ? 8 : 14);

    // --- Mandelbrot: ping-pong fractal echoes + crystal partials ---
    const echoIn = ctx.createGain();
    const shimmerEchoTap = ctx.createGain();
    shimmerEchoTap.gain.value = 0.55;
    shimmerBus.connect(shimmerEchoTap);
    shimmerEchoTap.connect(echoIn);
    const radEchoTap = ctx.createGain();
    radEchoTap.gain.value = 0.25;
    radiationBus.connect(radEchoTap);
    radEchoTap.connect(echoIn);

    const delayL = ctx.createDelay(1);
    delayL.delayTime.value = 0.235;
    const delayR = ctx.createDelay(1);
    delayR.delayTime.value = 0.353;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.3;
    echoIn.connect(delayL);
    delayL.connect(delayR);
    delayR.connect(echoFeedback);
    echoFeedback.connect(delayL);

    const echoOut = ctx.createGain();
    const echoPanL = ctx.createStereoPanner();
    echoPanL.pan.value = -0.7;
    const echoPanR = ctx.createStereoPanner();
    echoPanR.pan.value = 0.7;
    delayL.connect(echoPanL);
    echoPanL.connect(echoOut);
    delayR.connect(echoPanR);
    echoPanR.connect(echoOut);
    const mandelbrotEchoGain = ctx.createGain();
    mandelbrotEchoGain.gain.value = 0;
    echoOut.connect(mandelbrotEchoGain);
    mandelbrotEchoGain.connect(inputBus);

    const fractalShimmerGain = ctx.createGain();
    fractalShimmerGain.gain.value = 0;
    fractalShimmerGain.connect(inputBus);
    const fractalSend = ctx.createGain();
    fractalSend.gain.value = 0.5;
    fractalShimmerGain.connect(fractalSend);
    fractalSend.connect(spaceConvolver);
    const crystalPartials = [
      { f: 2420, g: 0.3, lfo: 0.077, pan: -0.35 },
      { f: 3630, g: 0.22, lfo: 0.093, pan: 0.4 },
    ];
    const crystalCount = this.lowPower ? 1 : crystalPartials.length;
    for (let i = 0; i < crystalCount; i++) {
      const partial = crystalPartials[i];
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = partial.f;
      const amp = ctx.createGain();
      amp.gain.value = partial.g * 0.4;
      lfoTo(amp.gain, partial.lfo, partial.g * 0.4, partial.g * 0.4);
      const panner = ctx.createStereoPanner();
      panner.pan.value = partial.pan;
      osc.connect(amp);
      amp.connect(panner);
      panner.connect(fractalShimmerGain);
      startOsc(osc, partial.f);
    }

    // --- Bifurcation: period-doubling pulse bus ---
    const pulseFxGain = ctx.createGain();
    pulseFxGain.gain.value = 0;
    pulseFxGain.connect(inputBus);
    const pulseSend = ctx.createGain();
    pulseSend.gain.value = 0.1;
    pulseFxGain.connect(pulseSend);
    pulseSend.connect(spaceConvolver);

    // --- Archive: warm stone-room resonance (196 Hz near-frequency slow beating) ---
    const stoneFxGain = ctx.createGain();
    stoneFxGain.gain.value = 0;
    stoneFxGain.connect(inputBus);
    const stoneLowpass = ctx.createBiquadFilter();
    stoneLowpass.type = 'lowpass';
    stoneLowpass.frequency.value = 480;
    stoneLowpass.Q.value = 0.7;
    const stoneToneGain = ctx.createGain();
    stoneToneGain.gain.value = 0.7;
    lfoTo(stoneToneGain.gain, 0.11, 0.25, 0.7);
    stoneToneGain.connect(stoneLowpass);
    stoneLowpass.connect(stoneFxGain);
    const stoneFreqs = this.lowPower ? [196] : [196, 196.7];
    for (const f of stoneFreqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const amp = ctx.createGain();
      amp.gain.value = 0.4;
      osc.connect(amp);
      amp.connect(stoneToneGain);
      startOsc(osc, f);
    }

    // --- Singularity: deep pressure layer ---
    const pressureFxGain = ctx.createGain();
    pressureFxGain.gain.value = 0;
    pressureFxGain.connect(inputBus);
    const pressureSend = ctx.createGain();
    pressureSend.gain.value = 0.25;
    pressureFxGain.connect(pressureSend);
    pressureSend.connect(spaceConvolver);
    const pressureToneGain = ctx.createGain();
    pressureToneGain.gain.value = 0.65;
    lfoTo(pressureToneGain.gain, 0.07, 0.35, 0.65);
    pressureToneGain.connect(pressureFxGain);
    const pressureFreqs = this.lowPower ? [30.5] : [30.5, 36.8];
    for (const f of pressureFreqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const amp = ctx.createGain();
      amp.gain.value = 0.5;
      osc.connect(amp);
      amp.connect(pressureToneGain);
      startOsc(osc, f);
    }

    // --- Scroll-driven zoom whoosh ---
    const scrollNoiseFilter = ctx.createBiquadFilter();
    scrollNoiseFilter.type = 'bandpass';
    scrollNoiseFilter.frequency.value = 420;
    scrollNoiseFilter.Q.value = 1.15;
    const scrollNoiseGain = ctx.createGain();
    scrollNoiseGain.gain.value = 0;
    const scrollNoise = ctx.createBufferSource();
    scrollNoise.buffer = noiseBuffer;
    scrollNoise.loop = true;
    scrollNoise.connect(scrollNoiseFilter);
    scrollNoiseFilter.connect(scrollNoiseGain);
    scrollNoiseGain.connect(inputBus);
    const scrollSend = ctx.createGain();
    scrollSend.gain.value = 0.2;
    scrollNoiseGain.connect(scrollSend);
    scrollSend.connect(spaceConvolver);
    scrollNoise.start(now);

    return {
      ctx,
      inputBus,
      masterGain,
      dryGain,
      lowpass,
      lowpassDeep,
      bassBoost,
      wetGain,
      uwReverbGain,
      subBus,
      windBus,
      carrierBus,
      ringLevel,
      shimmerBus,
      radiationBus,
      microGain,
      spaceWetGain,
      clickBuffers,
      noiseBuffer,
      mandelbrotEchoGain,
      fractalShimmerGain,
      pulseFxGain,
      stoneFxGain,
      pressureFxGain,
      scrollNoiseFilter,
      scrollNoiseGain,
    };
  }
}

class AbyssAudio {
  private refCount = 0;
  private initialized = false;
  private engine: AudioEngine | null = null;
  private config: SceneConfig | null = null;
  private unsubscribe: (() => void) | null = null;
  private lastEnabled = abyssStore.getState().soundEnabled;
  private gestureArmed = false;

  init(): void {
    this.refCount++;
    if (this.initialized) return;
    if (typeof window === 'undefined') return;
    this.initialized = true;
    this.lastEnabled = abyssStore.getState().soundEnabled;
    this.armGesture();
    this.unsubscribe = abyssStore.subscribe((state) => {
      if (state.soundEnabled === this.lastEnabled) return;
      this.lastEnabled = state.soundEnabled;
      if (state.soundEnabled) this.startFromGesture();
      else this.engine?.mute();
    });
  }

  dispose(): void {
    this.refCount = Math.max(0, this.refCount - 1);
    if (this.refCount > 0 || !this.initialized) return;
    this.initialized = false;
    this.disarmGesture();
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.engine?.dispose();
    this.engine = null;
  }

  attachConfig(config: SceneConfig): void {
    this.config = config;
    this.engine?.setConfig(config);
  }

  pulseScroll(amount: number): void {
    this.engine?.pulseScroll(amount);
  }

  private armGesture(): void {
    if (this.gestureArmed) return;
    this.gestureArmed = true;
    window.addEventListener('pointerdown', this.onGesture, true);
    window.addEventListener('keydown', this.onGesture, true);
    window.addEventListener('touchstart', this.onGesture, true);
  }

  private disarmGesture(): void {
    if (!this.gestureArmed) return;
    this.gestureArmed = false;
    window.removeEventListener('pointerdown', this.onGesture, true);
    window.removeEventListener('keydown', this.onGesture, true);
    window.removeEventListener('touchstart', this.onGesture, true);
  }

  private readonly onGesture = (event: Event): void => {
    if (!this.initialized) return;
    const target = event.target as Element | null;
    if (
      target &&
      typeof target.closest === 'function' &&
      target.closest('[data-sound-toggle]')
    ) {
      return;
    }
    if (!abyssStore.getState().soundEnabled) return;
    this.startFromGesture();
  };

  private startFromGesture(): void {
    if (typeof window === 'undefined') return;
    if (this.engine) {
      this.engine.unmute();
      return;
    }
    const config = this.config ?? defaultSceneConfig;
    const lowPower =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820;
    try {
      const engine = new AudioEngine(config, lowPower);
      engine.start(2.5);
      this.engine = engine;
      this.disarmGesture();
    } catch {
      // Web Audio unavailable or blocked: stay silent without breaking the page.
      this.disarmGesture();
    }
  }
}

export const abyssAudio = new AbyssAudio();
