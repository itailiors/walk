// WALK audio: the Reharm sound (sampled Rhodes comp, Reharm's triangle bass, lo-fi kick / rim / hat pulse)
// on plain Web Audio, no runtime deps. Samples are Reharm's FluidR3 Rhodes MP3s (public/assets/samples);
// an FM electric piano with Reharm's Rhodes preset plays until they decode.
// iOS: unlock() must run synchronously inside a tap (audioSession, silent <audio> loop, resume).
import type { Chord } from '../engine/theory';
import { mod12 } from '../engine/theory';
import { ASSETS } from '../ui/vfx';

// Phone speakers are quiet; the compressor keeps peaks in check, so the master can sit higher.
const MASTER_GAIN = 0.7;
const midiHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);
const SAMPLE_NOTES = ['C3', 'Eb3', 'Gb3', 'A3', 'C4', 'Eb4', 'Gb4', 'A4', 'C5', 'Eb5', 'Gb5', 'A5'];
const PC: Record<string, number> = { C: 0, Eb: 3, Gb: 6, A: 9 };

/** Tiny silent WAV (data URI) looped inside the tap so iOS uses the media channel. */
function silentWavDataUri(): string {
  const samples = 4000;
  const bytes = new Uint8Array(44 + samples);
  const dv = new DataView(bytes.buffer);
  const str = (o: number, s: string): void => [...s].forEach((c, i) => (bytes[o + i] = c.charCodeAt(0)));
  str(0, 'RIFF');
  dv.setUint32(4, 36 + samples, true);
  str(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true);
  dv.setUint32(28, 8000, true);
  dv.setUint16(32, 1, true);
  dv.setUint16(34, 8, true);
  str(36, 'data');
  dv.setUint32(40, samples, true);
  bytes.fill(128, 44);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

/** Comp voicing: the chord's four tones in one octave band (G3..F♯4), root included. */
export function compVoicing(chord: Chord): number[] {
  return chord.tones.map((pc) => 55 + mod12(pc - 55)).sort((a, b) => a - b);
}

export interface LineSpec {
  line: readonly (number | null)[];
  chords: readonly Chord[];
  bpm: number;
}

export class WalkAudio {
  private ctx: AudioContext | null = null;
  private dry: GainNode | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private samples = new Map<number, AudioBuffer>();
  private silentEl: HTMLAudioElement | null = null;
  private live = new Set<AudioScheduledSourceNode>();
  muted = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
      });
    }
  }

  /** Call synchronously inside a user gesture. Idempotent. */
  unlock(): void {
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = 'playback';
    } catch {
      /* unsupported */
    }
    if (!this.silentEl && typeof Audio !== 'undefined') {
      const el = new Audio(silentWavDataUri());
      el.loop = true;
      el.setAttribute('playsinline', '');
      this.silentEl = el;
    }
    void this.silentEl?.play().catch(() => undefined);
    if (!this.ctx) this.build();
    if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : MASTER_GAIN, this.ctx.currentTime, 0.02);
    if (m) this.stop();
  }

  private build(): void {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor({ latencyHint: 'interactive' });
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : MASTER_GAIN;
    const lofi = ctx.createBiquadFilter();
    lofi.type = 'lowpass';
    lofi.frequency.value = 7800;
    lofi.connect(comp).connect(master).connect(ctx.destination);

    // Short generated room (about 1.6 s of decaying noise), like Reharm's light reverb.
    const len = Math.floor(ctx.sampleRate * 1.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const verb = ctx.createConvolver();
    verb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.2;
    verb.connect(wet).connect(lofi);
    const dry = ctx.createGain();
    dry.connect(lofi);
    dry.connect(verb);
    this.dry = dry;
    this.master = master;

    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noise = nb;

    void this.loadSamples(ctx);
  }

  private async loadSamples(ctx: AudioContext): Promise<void> {
    await Promise.all(
      SAMPLE_NOTES.map(async (name) => {
        const m = /^([A-G]b?)(\d)$/.exec(name)!;
        const midi = (Number(m[2]) + 1) * 12 + PC[m[1]];
        try {
          const res = await fetch(`${ASSETS}/samples/rhodes/${name}.mp3`);
          const buf = await ctx.decodeAudioData(await res.arrayBuffer());
          this.samples.set(midi, buf);
        } catch {
          /* the FM electric piano keeps playing */
        }
      }),
    );
  }

  private track(node: AudioScheduledSourceNode): void {
    this.live.add(node);
    node.addEventListener('ended', () => this.live.delete(node));
  }

  /** Stops everything that is playing or scheduled. */
  stop(): void {
    for (const n of this.live) {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    }
    this.live.clear();
  }

  // ---- voices ----

  /** Rhodes: recorded sample repitched from the nearest note, else Reharm's FM preset. */
  private rhodes(midi: number, t: number, dur: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.dry) return;
    const amp = ctx.createGain();
    amp.connect(this.dry);
    const release = 0.8;
    if (this.samples.size > 0) {
      let best = -1;
      for (const k of this.samples.keys()) if (best < 0 || Math.abs(k - midi) < Math.abs(best - midi)) best = k;
      const src = ctx.createBufferSource();
      src.buffer = this.samples.get(best)!;
      src.playbackRate.value = Math.pow(2, (midi - best) / 12);
      src.connect(amp);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(vel * 1.1, t + 0.004);
      amp.gain.setTargetAtTime(0, t + dur, release / 3);
      src.start(t);
      src.stop(t + dur + release + 0.3);
      this.track(src);
      return;
    }
    const f = midiHz(midi);
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    car.frequency.value = f;
    mod.frequency.value = f * 3;
    modGain.gain.setValueAtTime(f * 2.2, t);
    modGain.gain.setTargetAtTime(f * 2.2 * 0.08, t, 0.18);
    mod.connect(modGain).connect(car.frequency);
    car.connect(amp);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(vel * 0.32, t + 0.004);
    amp.gain.setTargetAtTime(vel * 0.1, t + 0.004, 0.6);
    amp.gain.setTargetAtTime(0, t + dur, release / 3);
    car.start(t);
    mod.start(t);
    car.stop(t + dur + release + 0.3);
    mod.stop(t + dur + release + 0.3);
    this.track(car);
    this.track(mod);
  }

  /**
   * Reharm's bass: one plain triangle through the lo-fi bus, envelope A 10 ms / D 400 ms / S 0.55.
   * No sub sine, no filter sweep (that was the 808 boom). A faint octave-up triangle keeps the
   * pitch readable on phone speakers without adding weight.
   */
  private bass(midi: number, t: number, dur: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.dry) return;
    const f = midiHz(midi);
    const tri = ctx.createOscillator();
    tri.type = 'triangle';
    tri.frequency.value = f;
    const up = ctx.createOscillator();
    up.type = 'triangle';
    up.frequency.value = f * 2;
    const upGain = ctx.createGain();
    upGain.gain.value = 0.18;
    const amp = ctx.createGain();
    const peak = vel * 0.6;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + 0.01);
    amp.gain.setTargetAtTime(peak * 0.55, t + 0.01, 0.1);
    amp.gain.setTargetAtTime(0, t + dur, 0.08);
    tri.connect(amp);
    up.connect(upGain).connect(amp);
    amp.connect(this.dry);
    tri.start(t);
    up.start(t);
    tri.stop(t + dur + 0.6);
    up.stop(t + dur + 0.6);
    this.track(tri);
    this.track(up);
  }

  /** Reharm's lo-fi kick: short 5x pitch drop (about 330 to 65 Hz over 30 ms), no sub tail. */
  private kick(t: number, vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.dry) return;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(330, t);
    o.frequency.exponentialRampToValueAtTime(65, t + 0.03);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.3, t);
    g.gain.setTargetAtTime(0, t + 0.01, 0.06);
    o.connect(g).connect(this.dry);
    o.start(t);
    o.stop(t + 0.4);
    this.track(o);
  }

  private tick(t: number, kind: 'rim' | 'hat', vel: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.dry || !this.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = kind === 'rim' ? 'bandpass' : 'highpass';
    f.frequency.value = kind === 'rim' ? 1900 : 7000;
    f.Q.value = kind === 'rim' ? 1.2 : 0.7;
    const g = ctx.createGain();
    const decay = kind === 'rim' ? 0.05 : 0.02;
    g.gain.setValueAtTime(vel * (kind === 'rim' ? 0.22 : 0.08), t);
    g.gain.setTargetAtTime(0, t + 0.002, decay);
    src.connect(f).connect(g).connect(this.dry);
    src.start(t);
    src.stop(t + 0.25);
    this.track(src);
  }

  // ---- public sounds ----

  /** One walking-bass note, for tapping a key or a hint. */
  note(midi: number): void {
    if (this.muted || !this.ctx) return;
    this.bass(midi, this.ctx.currentTime + 0.01, 0.45, 0.8);
  }

  /** Gentle wooden thud for a lost take. */
  reject(): void {
    const ctx = this.ctx;
    if (this.muted || !ctx || !this.dry) return;
    const t = ctx.currentTime + 0.005;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(85, t + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.004);
    g.gain.setTargetAtTime(0, t + 0.004, 0.03);
    o.connect(g).connect(this.dry);
    o.start(t);
    o.stop(t + 0.4);
    this.track(o);
  }

  /** The 16 beats once: bass line, Rhodes comp per bar, kick / rim / hat pulse. Returns the start time. */
  playLine(spec: LineSpec): void {
    const ctx = this.ctx;
    this.stop();
    if (this.muted || !ctx) return;
    const t0 = ctx.currentTime + 0.06;
    const spb = 60 / spec.bpm;
    for (let beat = 0; beat < 16; beat++) {
      const t = t0 + beat * spb;
      const m = spec.line[beat];
      if (m !== null && m !== undefined) this.bass(m, t, spb * 0.92, beat % 4 === 0 ? 0.95 : 0.8);
      if (beat % 4 === 0) {
        const voicing = compVoicing(spec.chords[beat >> 2]);
        voicing.forEach((v, i) => this.rhodes(v, t + i * 0.012, spb * 3.6, 0.42));
        this.kick(t, 0.9);
      } else if (beat % 4 === 2) {
        this.kick(t, 0.6);
      } else {
        this.tick(t, 'rim', 0.8);
      }
      this.tick(t, 'hat', 0.7);
      this.tick(t + spb / 2, 'hat', 0.4);
    }
  }
}

export const walkAudio = new WalkAudio();
