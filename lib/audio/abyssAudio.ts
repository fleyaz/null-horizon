import {
  CameraPresetId,
  defaultSceneConfig,
  SceneConfig,
} from '@/lib/config/sceneConfig';
import { abyssStore } from '@/lib/state/abyssStore';

type AudioConfig = SceneConfig['audio'];

interface Profile {
  sub: number;
  wind: number;
  carrier: number;
  shimmer: number;
  radRate: number;
}

// Balance shifts per camera preset. AXIOM's underwater filtering is applied separately.
const PROFILES: Record<CameraPresetId, Profile> = {
  VOID: { sub: 1, wind: 1, carrier: 1, shimmer: 1, radRate: 1 },
  MANDELBROT: { sub: 1, wind: 0.9, carrier: 1.1, shimmer: 1.35, radRate: 1.15 },
  BIFURCATION: { sub: 1.1, wind: 0.9, carrier: 1.25, shimmer: 1.1, radRate: 1.25 },
  ARCHIVE: { sub: 0.9, wind: 0.85, carrier: 0.85, shimmer: 0.8, radRate: 0.75 },
  SINGULARITY: { sub: 1.35, wind: 1.1, carrier: 1.15, shimmer: 1.2, radRate: 1.4 },
};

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
  private readonly current: Profile = { ...PROFILES.VOID };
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
    if (!this.enabled) return;
    const sensitivity = this.config.audio.scrollSensitivity;
    this.scrollEnergy = clamp(this.scrollEnergy + amount * sensitivity * 2.5, 0, 1.2);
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
    return clamp(cfg.masterVolume * (this.underwater ? UNDERWATER_MAKEUP : 1), 0, 1.5);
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
    const dt = this.lastTick === 0 ? 0.04 : clamp(now - this.lastTick, 0.005, 0.1);
    this.lastTick = now;

    this.scrollEnergy *= Math.exp(-dt / 1.1);
    if (this.scrollEnergy < 0.001) this.scrollEnergy = 0;
    const energy = this.scrollEnergy;

    const state = abyssStore.getState();
    const underwaterNow = state.activeSection === 'AXIOM';
    if (underwaterNow !== this.underwater) this.setUnderwater(underwaterNow, now);

    const profile = PROFILES[state.cameraPreset];
    const k = 1 - Math.exp(-dt * 2.5);
    this.current.sub += (profile.sub - this.current.sub) * k;
    this.current.wind += (profile.wind - this.current.wind) * k;
    this.current.carrier += (profile.carrier - this.current.carrier) * k;
    this.current.shimmer += (profile.shimmer - this.current.shimmer) * k;
    this.current.radRate += (profile.radRate - this.current.radRate) * k;

    const cfg = this.config.audio;
    if (this.enabled) {
      this.setParam('master', g.masterGain.gain, this.masterTarget(), now, 0.15);
    }
    this.setParam(
      'sub',
      g.subBus.gain,
      cfg.subGain * this.current.sub * (1 + 0.35 * energy),
      now,
      0.08
    );
    this.setParam(
      'wind',
      g.windBus.gain,
      cfg.windGain * this.current.wind * (1 + 0.2 * energy) * 0.16,
      now,
      0.08
    );
    this.setParam(
      'carrier',
      g.carrierBus.gain,
      cfg.carrierGain * this.current.carrier * (1 + 0.55 * energy) * 0.09,
      now,
      0.08
    );
    this.setParam(
      'ring',
      g.ringLevel.gain,
      cfg.carrierGain * this.current.carrier * (1 + 0.5 * energy) * 0.11,
      now,
      0.08
    );
    this.setParam(
      'shimmer',
      g.shimmerBus.gain,
      cfg.shimmerGain * this.current.shimmer * (1 + 0.5 * energy) * 0.015,
      now,
      0.08
    );
    this.setParam('reverb', g.spaceWetGain.gain, cfg.reverbMix * 0.5, now, 0.12);
    this.setParam(
      'micro',
      g.microGain.gain,
      cfg.radiationMicroGain * 0.05 * (1 + 1.2 * energy),
      now,
      0.08
    );
    this.setParam('radLevel', g.radiationBus.gain, cfg.radiationGain, now, 0.08);

    if (ctx.state === 'running') this.scheduleClicks(now, energy, cfg);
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
        (1 + 1.8 * energy) *
        slowWave *
        (this.lowPower ? 0.85 : 1)
    );

    let guard = 0;
    while (this.nextClickAt < horizon && guard++ < 48) {
      const t = this.nextClickAt;
      const burstChance =
        cfg.radiationBurstiness * (0.55 + 0.45 * energy) * (0.4 + 0.6 * slowWave);
      const gap = () => 0.01 + -Math.log(1 - Math.random()) / baseRate;

      if (Math.random() < burstChance) {
        const count = 2 + Math.floor(Math.random() * 7);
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
    source.playbackRate.value = 0.82 + Math.random() * 0.42;

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.random() * 1.7 - 0.85;

    const amp = ctx.createGain();
    const snap = Math.random() < 0.07 ? 1.6 : 1;
    amp.gain.value =
      (0.045 + 0.21 * Math.pow(Math.random(), 1.8)) * snap * (1 + 0.35 * energy);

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
    for (const tone of subTones) {
      for (const side of [-1, 1]) {
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(subWave);
        osc.frequency.value = tone.f + side * 0.05;
        const amp = ctx.createGain();
        amp.gain.value = tone.g * 0.55;
        lfoTo(amp.gain, tone.lfo, tone.g * 0.45, tone.g * 0.55);
        const panner = ctx.createStereoPanner();
        panner.pan.value = tone.pan + side * 0.1;
        osc.connect(amp);
        amp.connect(panner);
        panner.connect(subSwell);
        startOsc(osc, tone.f);
      }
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
    ringNoise.buffer = createWhiteNoiseBuffer(ctx, 3, 0.5);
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
