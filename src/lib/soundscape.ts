// ═══════════════════════════════════════════════════════════════════════════
//  SOUNDSCAPE — a place you can hear.
//
//  Everything is synthesised live from the Web Audio API (no audio files), in
//  layers that fade in and out as you walk from place to place:
//
//    pad        a warm, slowly changing chord in the mood of the place
//    wind       gusting air, a thin whistle in it
//    water      a stream, lapping shallows, and a roaring rapid
//    fire       embers and crackle           drip   a cave
//    birds      a living meadow              electric  a storm in the trees
//    melody     sparse bells or plucked notes, through echo and a long room
//
//  and one-shot cues for what you do: footsteps when you walk, a chime when you
//  examine, a murmur when you listen, a swell when you dream.
// ═══════════════════════════════════════════════════════════════════════════

import type { FX } from "../art";

export type Cue = "go" | "do" | "want" | "hear" | "dream" | "still" | "found" | "wake";
export type Voice = "bell" | "pluck" | "none";

export interface Mix {
  pad: number;
  wind: number;
  water: number;
  rapids: number;
  fire: number;
  drip: number;
  electric: number;
  birds: number;
  voice: Voice;
  /** average seconds between melodic phrases */
  every: number;
  /** MIDI note of the tonic */
  root: number;
  scale: number[];
  /** 0 dark … 1 bright */
  bright: number;
}

const SC = {
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  major: [0, 2, 4, 5, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  locrian: [0, 1, 3, 5, 6, 8, 10],
};

const SILENT: Mix = {
  pad: 0, wind: 0, water: 0, rapids: 0, fire: 0, drip: 0, electric: 0, birds: 0,
  voice: "none", every: 0, root: 50, scale: SC.aeolian, bright: 0.4,
};

const BY_FX: Record<FX, Partial<Mix>> = {
  motes: { pad: 0.8, wind: 0.3, voice: "bell", every: 9, root: 50, scale: SC.aeolian, bright: 0.35 },
  wind: { pad: 0.5, wind: 0.85, voice: "pluck", every: 13, root: 52, scale: SC.dorian, bright: 0.45 },
  salt: { pad: 0.5, wind: 0.5, voice: "bell", every: 14, root: 53, scale: SC.mixolydian, bright: 0.45 },
  embers: { pad: 0.6, fire: 0.7, wind: 0.12, voice: "pluck", every: 12, root: 48, scale: SC.phrygian, bright: 0.3 },
  backward: { pad: 0.8, wind: 0.2, voice: "bell", every: 4.5, root: 47, scale: SC.harmonic, bright: 0.5 },
  mist: { pad: 0.7, wind: 0.3, water: 0.15, voice: "bell", every: 10, root: 50, scale: SC.dorian, bright: 0.4 },
  bubbles: { pad: 0.65, water: 0.55, wind: 0.12, voice: "bell", every: 7, root: 55, scale: SC.lydian, bright: 0.55 },
  drips: { pad: 0.55, drip: 1, wind: 0.1, voice: "bell", every: 16, root: 45, scale: SC.phrygian, bright: 0.25 },
  redsparks: { pad: 0.6, fire: 0.25, wind: 0.35, voice: "bell", every: 8, root: 46, scale: SC.harmonic, bright: 0.3 },
  gold: { pad: 0.85, wind: 0.1, voice: "pluck", every: 4, root: 55, scale: SC.lydian, bright: 0.7 },
  bluesparks: { pad: 0.5, electric: 0.7, wind: 0.3, voice: "bell", every: 14, root: 49, scale: SC.phrygian, bright: 0.4 },
  petals: { pad: 0.55, birds: 0.9, water: 0.18, wind: 0.18, voice: "pluck", every: 6, root: 57, scale: SC.major, bright: 0.8 },
  foam: { pad: 0.3, rapids: 1, wind: 0.1, voice: "none", every: 0, root: 52, scale: SC.dorian, bright: 0.5 },
};

// where a place sounds different from its weather
const BY_PLACE: Record<string, Partial<Mix>> = {
  rift: { root: 50, scale: SC.aeolian },
  cliff: { wind: 1, pad: 0.45, root: 52 },
  plain: { wind: 0.55, root: 53, every: 15 },
  khersitorn: { fire: 0.5, water: 0.2, wind: 0.2, root: 48 },
  tombs: { every: 3.6, root: 47 },
  gate: { water: 0.35, wind: 0.35, root: 51, scale: SC.aeolian },
  basin: { water: 0.6, root: 55 },
  taufield: { drip: 1, wind: 0.08, pad: 0.5 },
  tree: { scale: SC.locrian, bright: 0.2, wind: 0.5, every: 6, root: 44 },
  treeship: { pad: 0.9, bright: 0.75, every: 5 },
  farcaster: { pad: 0.9, bright: 0.7, every: 5.5, water: 0, wind: 0.15, scale: SC.lydian, root: 53 },
  poets: { fire: 0.2, wind: 0.4, every: 9, voice: "pluck", root: 50 },
  benares: { water: 0.5, wind: 0.2, voice: "pluck", every: 8, root: 54, scale: SC.mixolydian },
  grass: { wind: 1, pad: 0.4, every: 15, root: 55 },
  tesla: { electric: 0.8, wind: 0.35 },
  muriah: { pad: 0.9, bright: 0.75, every: 3.8, root: 57, scale: SC.major },
  finiah: { fire: 1, pad: 0.5, wind: 0.1, voice: "bell", every: 11, root: 45, scale: SC.phrygian, bright: 0.25 },
  manycolored: { birds: 1, root: 57 },
  rhone: { rapids: 1, pad: 0.3 },
};

export const DREAM_MIX: Mix = {
  ...SILENT, pad: 1, water: 0.12, wind: 0.05, voice: "pluck", every: 3, root: 55, scale: SC.lydian, bright: 0.8,
};

export function mixFor(placeId: string, fx: FX | undefined): Mix {
  return { ...SILENT, ...(fx ? BY_FX[fx] : BY_FX.motes), ...(BY_PLACE[placeId] ?? {}) };
}

// ───────────────────────────────────────────────────────────────────────────
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const choose = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

type Kind = "white" | "pink" | "brown";

export class Soundscape {
  private readonly ctx: BaseAudioContext;
  private readonly master: GainNode;
  private readonly dry: GainNode;
  private readonly revIn: GainNode;
  private readonly echoIn: GainNode;
  private readonly sfx: GainNode;
  private mix: Mix = { ...SILENT };
  private enabled = false;
  private timer: ReturnType<typeof setInterval> | null = null;

  // layer levels
  private lv!: Record<"pad" | "wind" | "water" | "rapids" | "fire" | "drip" | "electric" | "birds", GainNode>;
  private padLP!: BiquadFilterNode;
  private padOsc: OscillatorNode[] = [];
  private chordDeg = 0;
  private white!: AudioBuffer;

  // scheduler
  private nextChord = 0;
  private nextMelody = 0;
  private nextDrip = 0;
  private nextBird = 0;

  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.0001;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 24;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.35;
    this.master.connect(comp);
    comp.connect(ctx.destination);

    this.dry = ctx.createGain();
    this.dry.connect(this.master);

    // a long, dark room
    const conv = ctx.createConvolver();
    conv.buffer = this.impulse(3.8, 2.6);
    this.revIn = ctx.createGain();
    const revOut = ctx.createGain();
    revOut.gain.value = 0.6;
    this.revIn.connect(conv);
    conv.connect(revOut);
    revOut.connect(this.master);

    // a soft echo that feeds the room
    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.43;
    const fb = ctx.createGain();
    fb.gain.value = 0.36;
    const echoLP = ctx.createBiquadFilter();
    echoLP.type = "lowpass";
    echoLP.frequency.value = 2400;
    this.echoIn = ctx.createGain();
    this.echoIn.connect(delay);
    delay.connect(echoLP);
    echoLP.connect(fb);
    fb.connect(delay);
    echoLP.connect(this.dry);
    echoLP.connect(this.revIn);

    this.sfx = ctx.createGain();
    this.sfx.gain.value = 0.9;
    this.route(this.sfx, 1, 0.35, 0.15);

    this.white = this.noise("white", 4);
    this.build();
  }

  // ── plumbing ─────────────────────────────────────────────────────────────
  private route(node: AudioNode, dry = 1, rev = 0.3, echo = 0) {
    const d = this.ctx.createGain();
    d.gain.value = dry;
    node.connect(d);
    d.connect(this.dry);
    if (rev > 0) {
      const r = this.ctx.createGain();
      r.gain.value = rev;
      node.connect(r);
      r.connect(this.revIn);
    }
    if (echo > 0) {
      const e = this.ctx.createGain();
      e.gain.value = echo;
      node.connect(e);
      e.connect(this.echoIn);
    }
  }

  private impulse(seconds: number, decay: number): AudioBuffer {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // darker as it fades: a one-pole low-pass that closes over time
        const k = 0.55 + 0.4 * t;
        lp = lp * k + (Math.random() * 2 - 1) * (1 - k);
        d[i] = lp * Math.pow(1 - t, decay) * 3.2;
      }
    }
    return buf;
  }

  private noise(kind: Kind, seconds: number): AudioBuffer {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      let peak = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        let v = w;
        if (kind === "pink") {
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856;
          b4 = 0.55 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.016898;
          v = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
          b6 = w * 0.115926;
        } else if (kind === "brown") {
          last = (last + 0.02 * w) / 1.02;
          v = last;
        }
        d[i] = v;
        peak = Math.max(peak, Math.abs(v));
      }
      const g = 0.9 / (peak || 1);
      for (let i = 0; i < len; i++) d[i] *= g;
      // loop without a click
      const fade = Math.min(len >> 3, Math.floor(this.ctx.sampleRate * 0.05));
      for (let i = 0; i < fade; i++) {
        const a = i / fade;
        d[len - fade + i] = d[len - fade + i] * (1 - a) + d[i] * a;
      }
    }
    return buf;
  }

  /** sparse random pops: embers (soft, many) or zaps (sharp, few) */
  private crackle(kind: "fire" | "zap", seconds: number): AudioBuffer {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      const rate = kind === "fire" ? 15 : 1.1;
      const n = Math.floor(seconds * rate);
      for (let k = 0; k < n; k++) {
        const at = Math.floor(Math.random() * (len - sr * 0.3));
        const amp = kind === "fire" ? Math.pow(Math.random(), 2.4) : 0.35 + Math.random() * 0.65;
        const dur = kind === "fire" ? rnd(0.002, 0.014) : rnd(0.04, 0.2);
        const m = Math.floor(sr * dur);
        const buzz = kind === "zap" ? rnd(40, 140) : 0;
        for (let i = 0; i < m && at + i < len; i++) {
          const t = i / m;
          let v = (Math.random() * 2 - 1) * Math.exp(-5 * t) * amp;
          if (buzz) v *= Math.sign(Math.sin((2 * Math.PI * buzz * i) / sr)) * 0.5 + 0.5;
          d[at + i] += v * 0.9;
        }
      }
      const fade = Math.floor(sr * 0.02);
      for (let i = 0; i < fade; i++) {
        d[i] *= i / fade;
        d[len - 1 - i] *= i / fade;
      }
    }
    return buf;
  }

  private loop(buf: AudioBuffer, offset = Math.random() * 3): AudioBufferSourceNode {
    const s = this.ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start(0, offset % buf.duration);
    return s;
  }

  private filter(type: BiquadFilterType, f: number, q = 0.7): BiquadFilterNode {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  }

  private gain(v: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = v;
    return g;
  }

  /** a free-running modulator: osc → depth → param */
  private lfo(rate: number, depth: number, target: AudioParam) {
    const o = this.ctx.createOscillator();
    o.frequency.value = rate;
    const g = this.gain(depth);
    o.connect(g);
    g.connect(target);
    o.start();
  }

  // ── the layers ───────────────────────────────────────────────────────────
  private build() {
    const ctx = this.ctx;
    const mk = () => {
      const g = ctx.createGain();
      g.gain.value = 0;
      return g;
    };
    this.lv = {
      pad: mk(), wind: mk(), water: mk(), rapids: mk(), fire: mk(), drip: mk(), electric: mk(), birds: mk(),
    };

    // pad: eight slightly detuned saws in four voices, softened by a drifting low-pass
    this.padLP = this.filter("lowpass", 1200, 0.4);
    // Keep the pad's filter drift gentle: a wide sweep can make the chord sound
    // like a conspicuous rising-and-falling synth instead of a steady bed.
    this.lfo(0.025, 110, this.padLP.frequency);
    const bus = this.gain(0.1);
    for (let v = 0; v < 4; v++) {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = v === 3 ? "triangle" : "sawtooth";
        o.detune.value = det + rnd(-2, 2);
        o.frequency.value = 220;
        o.connect(bus);
        o.start();
        this.padOsc.push(o);
      }
    }
    bus.connect(this.padLP);
    this.padLP.connect(this.lv.pad);
    // Do not apply an unipolar LFO directly to the layer gain. AudioParam gain
    // cannot go below zero, so the negative half-cycle gets clipped and makes
    // an audible, uneven volume wobble.
    this.route(this.lv.pad, 0.9, 0.55, 0);

    // wind: gusting brown noise through a wandering band, plus a thin whistle
    {
      const bp = this.filter("bandpass", 380, 0.8);
      const gust = this.gain(0.6);
      this.loop(this.noise("brown", 7)).connect(bp);
      bp.connect(gust);
      gust.connect(this.lv.wind);
      this.lfo(0.06, 170, bp.frequency);
      this.lfo(0.11, 0.38, gust.gain);
      const hbp = this.filter("bandpass", 2400, 0.6);
      const hg = this.gain(0.2);
      this.loop(this.noise("pink", 6)).connect(hbp);
      hbp.connect(hg);
      hg.connect(gust);
      const wbp = this.filter("bandpass", 1300, 7);
      const wg = this.gain(0.1);
      this.loop(this.noise("pink", 5)).connect(wbp);
      wbp.connect(wg);
      wg.connect(this.lv.wind);
      this.lfo(0.13, 520, wbp.frequency);
      this.lfo(0.17, 0.08, wg.gain);
      this.route(this.lv.wind, 1, 0.2, 0);
    }

    // water: a babbling stream that laps in slow waves
    {
      const hp = this.filter("highpass", 260);
      const lp = this.filter("lowpass", 3400);
      const mod = this.gain(0.6);
      this.loop(this.noise("pink", 6)).connect(hp);
      hp.connect(lp);
      lp.connect(mod);
      mod.connect(this.lv.water);
      this.lfo(3.1, 0.14, mod.gain);
      this.lfo(5.3, 0.12, mod.gain);
      this.lfo(8.7, 0.08, mod.gain);
      this.lfo(0.13, 0.22, mod.gain);
      this.route(this.lv.water, 1, 0.25, 0);
    }

    // rapids: a broad roar over a low rumble
    {
      const hp = this.filter("highpass", 140);
      const lp = this.filter("lowpass", 5200);
      const rg = this.gain(0.8);
      this.loop(this.noise("white", 5)).connect(hp);
      hp.connect(lp);
      lp.connect(rg);
      rg.connect(this.lv.rapids);
      this.lfo(0.21, 0.12, rg.gain);
      const lp2 = this.filter("lowpass", 220);
      const rb = this.gain(1.1);
      this.loop(this.noise("brown", 6)).connect(lp2);
      lp2.connect(rb);
      rb.connect(this.lv.rapids);
      this.lfo(0.09, 0.2, rb.gain);
      this.route(this.lv.rapids, 1, 0.2, 0);
    }

    // fire: a warm bed with crackling embers on top
    {
      const hp = this.filter("highpass", 800);
      this.loop(this.crackle("fire", 11)).connect(hp);
      const cg = this.gain(1);
      hp.connect(cg);
      cg.connect(this.lv.fire);
      const bp = this.filter("bandpass", 240, 0.7);
      const bed = this.gain(0.5);
      this.loop(this.noise("brown", 6)).connect(bp);
      bp.connect(bed);
      bed.connect(this.lv.fire);
      this.lfo(0.3, 0.2, bed.gain);
      this.lfo(1.7, 0.09, bed.gain);
      this.route(this.lv.fire, 1, 0.12, 0);
    }

    // electric: zaps in the leaves, a hum, and thunder a long way off
    {
      const hp = this.filter("highpass", 2400);
      this.loop(this.crackle("zap", 13)).connect(hp);
      const zg = this.gain(0.9);
      hp.connect(zg);
      zg.connect(this.lv.electric);
      const hum = ctx.createOscillator();
      hum.type = "triangle";
      hum.frequency.value = 118;
      const hg = this.gain(0.035);
      hum.connect(hg);
      hg.connect(this.lv.electric);
      hum.start();
      this.lfo(0.4, 0.015, hg.gain);
      const tl = this.filter("lowpass", 150);
      const tg = this.gain(0.7);
      this.loop(this.noise("brown", 7)).connect(tl);
      tl.connect(tg);
      tg.connect(this.lv.electric);
      this.lfo(0.07, 0.45, tg.gain);
      this.route(this.lv.electric, 1, 0.4, 0.1);
    }

    this.route(this.lv.drip, 0.7, 1, 0.35);
    this.route(this.lv.birds, 0.9, 0.35, 0);
  }

  // ── notes ────────────────────────────────────────────────────────────────
  private note(deg: number, octave = 0): number {
    const sc = this.mix.scale;
    const i = ((deg % 7) + 7) % 7;
    return this.mix.root + octave * 12 + sc[i] + 12 * Math.floor(deg / 7);
  }

  private setChord(deg: number, slow: boolean) {
    this.chordDeg = deg;
    const t = this.ctx.currentTime;
    const tones = [deg, deg + 2, deg + 4, deg + 7];
    tones.forEach((d, v) => {
      const f = mtof(this.note(d, v === 0 ? 0 : 1));
      for (let k = 0; k < 2; k++) {
        const p = this.padOsc[v * 2 + k].frequency;
        p.cancelScheduledValues(t);
        if (slow) p.setTargetAtTime(f, t, 2.6);
        else p.setValueAtTime(f, t);
      }
    });
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private bell(t: number, f: number, vel: number, out: AudioNode = this.sfx, ring = 1) {
    const ctx = this.ctx;
    const g = this.gain(1);
    g.connect(out);
    const parts: [number, number, number][] = [
      [1, 1, 4.2],
      [2.0, 0.34, 2.6],
      [2.76, 0.26, 1.8],
      [5.4, 0.1, 1.0],
    ];
    for (const [ratio, amp, dec] of parts) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f * ratio;
      const pg = this.gain(1);
      this.env(pg, t, vel * amp, 0.004, dec * ring);
      o.connect(pg);
      pg.connect(g);
      o.start(t);
      o.stop(t + 0.01 + dec * ring + 0.2);
    }
  }

  private pluck(t: number, f: number, vel: number, out: AudioNode = this.sfx) {
    const ctx = this.ctx;
    const lp = this.filter("lowpass", 1100 + this.mix.bright * 2800, 0.6);
    const g = this.gain(1);
    lp.connect(g);
    g.connect(out);
    this.env(g, t, vel, 0.006, 1.7);
    lp.frequency.setValueAtTime(3200 + this.mix.bright * 2000, t);
    lp.frequency.exponentialRampToValueAtTime(700, t + 1.2);
    const a = ctx.createOscillator();
    a.type = "triangle";
    a.frequency.value = f;
    const b = ctx.createOscillator();
    b.type = "sine";
    b.frequency.value = f * 2;
    const bg = this.gain(0.28);
    a.connect(lp);
    b.connect(bg);
    bg.connect(lp);
    for (const o of [a, b]) {
      o.start(t);
      o.stop(t + 2.2);
    }
  }

  private melodyOut(): GainNode {
    const g = this.gain(0.95);
    this.route(g, 0.55, 0.9, 0.5);
    return g;
  }

  private phrase(t: number) {
    const m = this.mix;
    if (m.voice === "none" || m.every <= 0) return;
    const out = this.melodyOut();
    const tones = [0, 2, 4, 7, 9, 11];
    let deg = this.chordDeg + choose(tones);
    if (m.voice === "bell") {
      const n = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        this.bell(t, mtof(this.note(deg, 1)), rnd(0.07, 0.13), out, 1.1);
        t += rnd(0.9, 1.7);
        deg += choose([-2, 2, 3, -1]);
      }
    } else {
      const n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        this.pluck(t, mtof(this.note(deg, 1)), rnd(0.07, 0.12), out);
        t += rnd(0.32, 0.6) * (Math.random() < 0.2 ? 2 : 1);
        deg += choose([-2, -1, 1, 1, 2]);
      }
    }
  }

  private drip(t: number) {
    const f = rnd(700, 1750);
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.05);
    const g = this.gain(1);
    this.env(g, t, rnd(0.1, 0.22), 0.003, rnd(0.1, 0.2));
    o.connect(g);
    g.connect(this.lv.drip);
    o.start(t);
    o.stop(t + 0.4);
  }

  private bird(t: number) {
    const ctx = this.ctx;
    const pan = ctx.createStereoPanner();
    pan.pan.value = rnd(-0.8, 0.8);
    pan.connect(this.lv.birds);
    const base = rnd(2300, 4200);
    const n = 2 + Math.floor(Math.random() * 4);
    const rise = Math.random() < 0.5;
    for (let i = 0; i < n; i++) {
      const tt = t + i * rnd(0.08, 0.17);
      const o = ctx.createOscillator();
      o.type = "sine";
      const f0 = base * (1 + i * 0.03 * (rise ? 1 : -1));
      o.frequency.setValueAtTime(f0, tt);
      o.frequency.linearRampToValueAtTime(f0 * rnd(0.78, 1.3), tt + 0.07);
      const g = this.gain(1);
      this.env(g, tt, rnd(0.05, 0.1), 0.008, 0.08);
      o.connect(g);
      g.connect(pan);
      o.start(tt);
      o.stop(tt + 0.2);
    }
  }

  // ── one-shot cues ────────────────────────────────────────────────────────
  private step(t: number, hard: boolean) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.white;
    const f = this.filter(hard ? "bandpass" : "lowpass", hard ? rnd(1500, 2300) : rnd(700, 1100), hard ? 0.9 : 0.7);
    const g = this.gain(1);
    this.env(g, t, rnd(0.45, 0.7), 0.003, hard ? 0.08 : 0.12);
    s.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    s.start(t, Math.random() * 3, 0.3);
  }

  cue(c: Cue, fx?: FX) {
    if (!this.enabled) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.03;
    const f = (deg: number, oct = 1) => mtof(this.note(deg, oct));
    const d = this.chordDeg;

    switch (c) {
      case "go": {
        const hard = fx === "salt" || fx === "embers" || fx === "motes";
        const wet = fx === "foam" || fx === "bubbles";
        for (let i = 0; i < 5; i++) this.step(t + i * rnd(0.4, 0.5) + 0.05, hard && !wet);
        // a breath of air as the scene changes
        const s = ctx.createBufferSource();
        s.buffer = this.noise("pink", 2);
        const bp = this.filter("bandpass", 250, 1.2);
        bp.frequency.setValueAtTime(250, t);
        bp.frequency.exponentialRampToValueAtTime(1100, t + 1.2);
        const g = this.gain(1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        s.connect(bp);
        bp.connect(g);
        g.connect(this.sfx);
        s.start(t);
        break;
      }
      case "do": {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(1500, t);
        o.frequency.exponentialRampToValueAtTime(650, t + 0.06);
        const g = this.gain(1);
        this.env(g, t, 0.14, 0.002, 0.07);
        o.connect(g);
        g.connect(this.sfx);
        o.start(t);
        o.stop(t + 0.2);
        this.bell(t + 0.07, f(d + choose([2, 4, 7]), 1), 0.13, this.sfx, 0.8);
        break;
      }
      case "want": {
        this.pluck(t, f(d + 2, 1), 0.13);
        this.pluck(t + 0.17, f(d + 4, 1), 0.13);
        this.bell(t + 0.36, f(d + 7, 1), 0.1, this.sfx, 0.9);
        break;
      }
      case "hear": {
        // a murmur of syllables: short bursts of noise shaped by two vowel-like bands
        const src = this.noise("pink", 3);
        const out = this.gain(1);
        out.connect(this.sfx);
        let tt = t + 0.1;
        const end = t + 2.6;
        while (tt < end) {
          if (Math.random() > 0.16) {
            const len = rnd(0.09, 0.2);
            const s = ctx.createBufferSource();
            s.buffer = src;
            const g = this.gain(1);
            this.env(g, tt, rnd(0.16, 0.34), 0.025, len);
            for (const [fc, q] of [[rnd(420, 760), 4], [rnd(1300, 2300), 5]] as const) {
              const bp = this.filter("bandpass", fc, q);
              s.connect(bp);
              bp.connect(g);
            }
            g.connect(out);
            s.start(tt, Math.random() * 1.5, len + 0.1);
          }
          tt += rnd(0.11, 0.25);
        }
        this.pluck(t, f(d, 0), 0.1);
        break;
      }
      case "dream": {
        const degs = [0, 2, 4, 7, 9, 11, 14];
        degs.forEach((x, i) => this.bell(t + i * 0.24, f(d + x, 1), 0.11, this.sfx, 1.2));
        const s = ctx.createBufferSource();
        s.buffer = this.noise("pink", 3);
        const hp = this.filter("highpass", 1600);
        const g = this.gain(1);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.09, t + 2.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
        s.connect(hp);
        hp.connect(g);
        g.connect(this.sfx);
        s.start(t);
        break;
      }
      case "still": {
        this.bell(t, f(d, 0), 0.22, this.sfx, 1.6);
        this.bell(t + 0.9, f(d + 4, 0), 0.12, this.sfx, 1.6);
        break;
      }
      case "found": {
        [0, 2, 4, 7].forEach((x, i) => this.pluck(t + i * 0.1, f(d + x, 1), 0.13));
        this.bell(t + 0.42, f(d + 9, 1), 0.14, this.sfx, 1.3);
        break;
      }
      case "wake": {
        [0, 4, 7].forEach((x, i) => this.bell(t + i * 0.5, f(d + x, 1), 0.12, this.sfx, 1.3));
        break;
      }
    }
  }

  // ── control ──────────────────────────────────────────────────────────────
  setMix(next: Mix, immediate = false) {
    const first = this.nextChord === 0;
    this.mix = next;
    const t = this.ctx.currentTime;
    const to = (g: GainNode, v: number) => {
      g.gain.cancelScheduledValues(t);
      if (immediate) g.gain.setValueAtTime(v, t);
      else g.gain.setTargetAtTime(v, t, 2.2);
    };
    // levels are set so that the layers sit evenly against each other
    to(this.lv.pad, next.pad * 0.3);
    to(this.lv.wind, next.wind * 0.7);
    to(this.lv.water, next.water * 0.38);
    to(this.lv.rapids, next.rapids * 0.15);
    to(this.lv.fire, next.fire * 0.4);
    to(this.lv.drip, next.drip * 1.4);
    to(this.lv.electric, next.electric * 0.24);
    to(this.lv.birds, next.birds * 1.5);
    this.padLP.frequency.setTargetAtTime(700 + next.bright * 1500, t, 2);
    this.setChord(0, !immediate && !first);
    if (!this.nextChord) {
      this.nextChord = t + rnd(14, 20);
      this.nextMelody = t + rnd(2, 5);
      this.nextDrip = t + 1;
      this.nextBird = t + 1.5;
    }
  }

  /** schedule everything that should sound before `until` (seconds of audio time) */
  pump(until: number) {
    const now = this.ctx.currentTime;
    const m = this.mix;
    if (this.nextChord < now) this.nextChord = now + 1;
    while (this.nextChord < until) {
      const next = choose([0, 0, 5, 3, 4, 2, 6]);
      if (this.nextChord >= now) this.setChord(next, true);
      this.nextChord += rnd(14, 22);
    }
    if (this.nextMelody < now) this.nextMelody = now + rnd(1, 3);
    while (this.nextMelody < until) {
      this.phrase(this.nextMelody);
      this.nextMelody += m.every > 0 ? m.every * rnd(0.6, 1.4) : 3;
    }
    if (this.nextDrip < now) this.nextDrip = now + 1;
    while (this.nextDrip < until) {
      if (m.drip > 0.05) this.drip(this.nextDrip);
      this.nextDrip += m.drip > 0.05 ? rnd(1.2, 4.5) / m.drip : 2;
    }
    if (this.nextBird < now) this.nextBird = now + 1;
    while (this.nextBird < until) {
      if (m.birds > 0.05) this.bird(this.nextBird);
      this.nextBird += m.birds > 0.05 ? rnd(1.5, 6) / m.birds : 2;
    }
  }

  /** begin scheduling in real time */
  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (this.enabled) this.pump(this.ctx.currentTime + 2.5);
    }, 400);
  }

  setEnabled(on: boolean, immediate = false) {
    this.enabled = on;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    if (on) {
      if (this.ctx.state === "suspended") void (this.ctx as AudioContext).resume?.();
      if (immediate) this.master.gain.setValueAtTime(0.85, t);
      else this.master.gain.setTargetAtTime(0.85, t, 1.2);
    } else {
      if (immediate) this.master.gain.setValueAtTime(0.0001, t);
      else {
        this.master.gain.setTargetAtTime(0.0001, t, 0.3);
        setTimeout(() => {
          if (!this.enabled) void (this.ctx as AudioContext).suspend?.();
        }, 900);
      }
    }
  }
}
