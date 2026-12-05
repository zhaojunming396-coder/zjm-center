"use client";

/**
 * Energetic 124 BPM drum-driven workout groove in E Minor (Em -> C -> G -> D)
 * for the Fitness AI showcase reel. Uses Web Audio synthesis + DynamicsCompressor
 * with zero external audio files.
 */

const BPM = 124;
const STEP_SECONDS = 60 / BPM / 4; // 16th-note grid (~0.12097s)
const LOOP_STEPS = 64; // 4 bars

type BarHarmonic = {
  bassMidi: number;
  chordMidis: readonly number[];
};

// 4-bar energetic progression: Em -> C -> G -> D
const BARS: readonly BarHarmonic[] = [
  { bassMidi: 40, chordMidis: [64, 67, 71] }, // Em
  { bassMidi: 36, chordMidis: [64, 67, 72] }, // C
  { bassMidi: 43, chordMidis: [62, 67, 71] }, // G
  { bassMidi: 38, chordMidis: [62, 66, 69] }, // D
];

// Upbeat staccato synth-pluck hook across 64 16th steps
const HOOK_MELODY: Readonly<Record<number, number>> = {
  0: 71, 3: 76, 6: 74, 10: 71, 14: 67,
  16: 72, 19: 76, 22: 74, 26: 72, 30: 67,
  32: 71, 35: 74, 38: 79, 42: 74, 46: 71,
  48: 69, 51: 74, 54: 78, 58: 74, 62: 69,
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class FitnessReelAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;
  private active = false;

  private ensureGraph(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();

      // Master bus + gentle compressor for tight punch
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;
      compressor.connect(ctx.destination);

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(compressor);

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.92;
      dryBus.connect(master);

      // Tight studio ambience delay
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = STEP_SECONDS * 3; // dotted 8th bounce
      const feedback = ctx.createGain();
      feedback.gain.value = 0.2;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2400;
      const wet = ctx.createGain();
      wet.gain.value = 0.22;

      const delaySend = ctx.createGain();
      delaySend.gain.value = 1;
      delaySend.connect(delay);
      delay.connect(damp);
      damp.connect(feedback);
      feedback.connect(delay);
      damp.connect(wet);
      wet.connect(master);

      // Cached 1s white noise buffer for hats/clap
      const length = Math.floor(ctx.sampleRate * 1.0);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.ctx = ctx;
      this.master = master;
      this.dryBus = dryBus;
      this.delaySend = delaySend;
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  isSuspended(): boolean {
    return !this.ctx || this.ctx.state !== "running";
  }

  start(): boolean {
    const ctx = this.ensureGraph();
    if (!ctx || !this.master) return false;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    if (!this.active) {
      this.active = true;
      const now = ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(0.36, now + 0.16);

      this.nextTime = now + 0.03;
      if (this.timer !== null) window.clearInterval(this.timer);
      this.timer = window.setInterval(() => this.schedule(), 50);
      this.schedule();
    }
    return ctx.state === "running";
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.linearRampToValueAtTime(0, now + 0.12);
    }
  }

  playTap() {
    if (!this.active || !this.ctx || this.ctx.state !== "running" || !this.dryBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    osc.connect(gain);
    gain.connect(this.dryBus);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  dispose() {
    this.stop();
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    this.dryBus = null;
    this.delaySend = null;
    this.noiseBuffer = null;
    if (ctx && ctx.state !== "closed") {
      void ctx.close().catch(() => {});
    }
  }

  private schedule() {
    if (!this.active || !this.ctx || this.ctx.state !== "running") return;
    const lookAhead = 0.18;
    while (this.nextTime < this.ctx.currentTime + lookAhead) {
      const idx = this.step % LOOP_STEPS;
      this.triggerStep(idx, this.nextTime);
      this.nextTime += STEP_SECONDS;
      this.step += 1;
    }
  }

  private triggerStep(idx: number, at: number) {
    const barIdx = Math.floor(idx / 16);
    const barStep = idx % 16;
    const bar = BARS[barIdx] ?? BARS[0];

    // 1. Punchy Four-on-the-Floor Kick (+ upbeat pickup on bars 2 & 4)
    if (
      barStep === 0 ||
      barStep === 4 ||
      barStep === 8 ||
      barStep === 12 ||
      ((barIdx === 1 || barIdx === 3) && barStep === 14)
    ) {
      this.playKick(at);
    }

    // 2. Crisp Studio Clap / Snare backbeat
    if (barStep === 4 || barStep === 12) {
      this.playClap(at);
    }

    // 3. Driving 16th Hi-Hat & Shaker groove
    const isOffbeat8th = barStep % 4 === 2;
    const isEven16th = barStep % 2 === 0;
    this.playHiHat(at, isOffbeat8th ? "open" : isEven16th ? "closed" : "ghost");

    // 4. Syncopated Bouncy Bassline
    if (barStep === 0 || barStep === 3 || barStep === 6 || barStep === 10 || barStep === 14) {
      this.playBass(midiToFreq(bar.bassMidi), at);
    }

    // 5. Upbeat Staccato Pluck Chords
    if (barStep === 0 || barStep === 6 || barStep === 10 || barStep === 14) {
      this.playChordStab(bar.chordMidis, at, barStep === 0 ? 0.055 : 0.045);
    }

    // 6. Athletic Hook Pluck
    const hookMidi = HOOK_MELODY[idx];
    if (hookMidi !== undefined) {
      this.playHookPluck(midiToFreq(hookMidi), at);
    }
  }

  private playKick(at: number) {
    if (!this.ctx || !this.dryBus) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, at);
    osc.frequency.exponentialRampToValueAtTime(46, at + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, at);
    env.gain.linearRampToValueAtTime(0.48, at + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.185);

    osc.connect(env);
    env.connect(this.dryBus);
    osc.start(at);
    osc.stop(at + 0.2);

    // Subtle beater click transient
    const click = ctx.createOscillator();
    click.type = "triangle";
    click.frequency.setValueAtTime(380, at);
    click.frequency.exponentialRampToValueAtTime(95, at + 0.018);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.16, at);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.022);

    click.connect(clickGain);
    clickGain.connect(this.dryBus);
    click.start(at);
    click.stop(at + 0.026);
  }

  private playClap(at: number) {
    if (!this.ctx || !this.dryBus || !this.delaySend || !this.noiseBuffer) return;
    const ctx = this.ctx;

    // Noise clap double-hit burst
    for (const offset of [0, 0.012]) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1800, at + offset);
      bp.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, at + offset);
      gain.gain.linearRampToValueAtTime(offset === 0 ? 0.14 : 0.2, at + offset + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + offset + 0.115);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.dryBus);
      gain.connect(this.delaySend);
      src.start(at + offset);
      src.stop(at + offset + 0.13);
    }

    // Snappy 210 Hz snare body thump
    const body = ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(210, at);
    body.frequency.exponentialRampToValueAtTime(125, at + 0.06);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.16, at);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);

    body.connect(bodyGain);
    bodyGain.connect(this.dryBus);
    body.start(at);
    body.stop(at + 0.095);
  }

  private playHiHat(at: number, mode: "open" | "closed" | "ghost") {
    if (!this.ctx || !this.dryBus || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(7500, at);

    const decay = mode === "open" ? 0.085 : 0.028;
    const peak = mode === "open" ? 0.125 : mode === "closed" ? 0.065 : 0.032;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.dryBus);
    src.start(at);
    src.stop(at + decay + 0.01);
  }

  private playBass(freq: number, at: number) {
    if (!this.ctx || !this.dryBus) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 2.5;
    filter.frequency.setValueAtTime(950, at);
    filter.frequency.exponentialRampToValueAtTime(190, at + 0.11);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(0.24, at + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);

    const saw = ctx.createOscillator();
    saw.type = "sawtooth";
    saw.frequency.setValueAtTime(freq, at);
    const sawGain = ctx.createGain();
    sawGain.gain.value = 0.45;

    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(freq, at);

    saw.connect(sawGain);
    sawGain.connect(filter);
    sub.connect(filter);
    filter.connect(env);
    env.connect(this.dryBus);

    saw.start(at);
    sub.start(at);
    saw.stop(at + 0.21);
    sub.stop(at + 0.21);
  }

  private playChordStab(midis: readonly number[], at: number, level: number) {
    if (!this.ctx || !this.dryBus || !this.delaySend) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, at);
    filter.frequency.exponentialRampToValueAtTime(520, at + 0.11);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(level, at + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);

    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.delaySend);

    for (const midi of midis) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(midiToFreq(midi), at);
      osc.connect(filter);
      osc.start(at);
      osc.stop(at + 0.17);
    }
  }

  private playHookPluck(freq: number, at: number) {
    if (!this.ctx || !this.dryBus || !this.delaySend) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2800, at);
    filter.frequency.exponentialRampToValueAtTime(700, at + 0.1);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(0.095, at + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);

    const tri = ctx.createOscillator();
    tri.type = "triangle";
    tri.frequency.setValueAtTime(freq, at);

    const sine = ctx.createOscillator();
    sine.type = "sine";
    sine.frequency.setValueAtTime(freq, at);

    tri.connect(filter);
    sine.connect(filter);
    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.delaySend);

    tri.start(at);
    sine.start(at);
    tri.stop(at + 0.22);
    sine.stop(at + 0.22);
  }
}
