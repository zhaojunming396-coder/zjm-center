"use client";

/**
 * Lightweight generative audio for placeholder tracks (no audio files needed),
 * plus a file-based path for real recordings (`src`).
 * The AudioContext is created lazily on the first user gesture.
 */

export type SynthPreset = {
  bpm: number;
  /** MIDI note of the tonic. */
  root: number;
  /** Chord progression; each chord is semitone offsets from root, 2 bars each. */
  chords: number[][];
  pad: { wave: OscillatorType; cutoff: number; gain: number };
  arp?: { pattern: number[]; wave: OscillatorType; octave: number; gain: number; every: 1 | 2 | 4 };
  drums?: { kick: number[]; hat: number[]; gain: number };
  rain?: number;
};

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class SynthVoice {
  private bus: GainNode;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;
  private rainSource: AudioBufferSourceNode | null = null;
  private stopped = false;

  constructor(
    private ctx: AudioContext,
    out: AudioNode,
    private send: AudioNode,
    private noise: AudioBuffer,
    private preset: SynthPreset,
  ) {
    this.bus = ctx.createGain();
    this.bus.gain.value = 0;
    this.bus.connect(out);
  }

  start() {
    const { ctx } = this;
    this.bus.gain.setTargetAtTime(1, ctx.currentTime, 0.08);
    this.nextTime = ctx.currentTime + 0.05;
    if (this.preset.rain) this.startRain(this.preset.rain);
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    const { ctx } = this;
    if (this.timer !== null) window.clearInterval(this.timer);
    const now = ctx.currentTime;
    this.bus.gain.cancelScheduledValues(now);
    this.bus.gain.setValueAtTime(this.bus.gain.value, now);
    this.bus.gain.linearRampToValueAtTime(0, now + 0.035);
    const bus = this.bus;
    const rain = this.rainSource;
    window.setTimeout(() => {
      try { rain?.stop(); } catch {}
      bus.disconnect();
    }, 80);
  }

  private schedule() {
    const sixteenth = 60 / this.preset.bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime, sixteenth);
      this.nextTime += sixteenth;
      this.step++;
    }
  }

  private playStep(step: number, time: number, sixteenth: number) {
    const { preset } = this;
    const chordSteps = 32;
    const chord = preset.chords[Math.floor(step / chordSteps) % preset.chords.length];

    if (step % chordSteps === 0) {
      chord.forEach((offset) => this.pad(preset.root + offset - 12, time, sixteenth * chordSteps));
    }

    if (preset.arp && step % preset.arp.every === 0) {
      const i = Math.floor(step / preset.arp.every) % preset.arp.pattern.length;
      const degree = preset.arp.pattern[i];
      if (degree >= 0) {
        const note = preset.root + chord[degree % chord.length] + 12 * (preset.arp.octave + Math.floor(degree / chord.length));
        this.pluck(note, time);
      }
    }

    if (preset.drums) {
      const inBar = step % 16;
      if (preset.drums.kick.includes(inBar)) this.kick(time);
      if (preset.drums.hat.includes(inBar)) this.hat(time, inBar % 4 === 2 ? 1 : 0.55);
    }
  }

  private pad(note: number, time: number, length: number) {
    const { ctx, preset } = this;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = preset.pad.cutoff;
    filter.Q.value = 0.4;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(preset.pad.gain, time + 1.6);
    env.gain.setValueAtTime(preset.pad.gain, time + length - 0.2);
    env.gain.linearRampToValueAtTime(0, time + length + 1.6);
    filter.connect(env);
    env.connect(this.bus);
    env.connect(this.send);
    for (const detune of [-7, 7]) {
      const osc = ctx.createOscillator();
      osc.type = preset.pad.wave;
      osc.frequency.value = midiToFreq(note);
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + length + 1.8);
    }
  }

  private pluck(note: number, time: number) {
    const { ctx, preset } = this;
    const arp = preset.arp!;
    const osc = ctx.createOscillator();
    osc.type = arp.wave;
    osc.frequency.value = midiToFreq(note);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(arp.gain, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.7);
    osc.connect(env);
    env.connect(this.bus);
    env.connect(this.send);
    osc.start(time);
    osc.stop(time + 0.75);
  }

  private kick(time: number) {
    const { ctx } = this;
    const gain = this.preset.drums!.gain;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(120, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
    osc.connect(env);
    env.connect(this.bus);
    osc.start(time);
    osc.stop(time + 0.35);
  }

  private hat(time: number, accent: number) {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const env = ctx.createGain();
    env.gain.setValueAtTime(this.preset.drums!.gain * 0.22 * accent, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(hp);
    hp.connect(env);
    env.connect(this.bus);
    src.start(time, Math.random());
    src.stop(time + 0.06);
  }

  private startRain(level: number) {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2400;
    bp.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.value = level;
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.bus);
    src.start();
    this.rainSource = src;
  }
}

export type EngineTrack = { src?: string; synth?: SynthPreset };

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private voice: SynthVoice | null = null;
  private media: HTMLAudioElement | null = null;
  private startedAt = 0;
  private pausedAt = 0;
  private paused = false;
  private volume = 0.7;

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = this.volume * 0.5;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);

    // simple feedback delay as a "room"
    const send = ctx.createGain();
    send.gain.value = 0.28;
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.36;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2600;
    send.connect(delay);
    delay.connect(tone);
    tone.connect(feedback);
    feedback.connect(delay);
    tone.connect(master);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    this.ctx = ctx;
    this.master = master;
    this.delaySend = send;
    this.noise = noise;
    return ctx;
  }

  load(track: EngineTrack) {
    this.voice?.stop();
    this.voice = null;
    this.paused = false;
    if (track.src) {
      if (!this.media) {
        this.media = new Audio();
        this.media.preload = "auto";
      }
      this.media.volume = this.volume;
      this.media.src = track.src;
      this.media.currentTime = 0;
      void this.media.play().catch(() => {});
    } else if (track.synth) {
      if (this.media) {
        this.media.pause();
        this.media = null;
      }
      const ctx = this.ensure();
      if (ctx.state === "suspended") void ctx.resume();
      this.voice = new SynthVoice(ctx, this.master!, this.delaySend!, this.noise!, track.synth);
      this.voice.start();
      this.startedAt = ctx.currentTime;
    }
  }

  pause() {
    this.paused = true;
    if (this.media) this.media.pause();
    else if (this.ctx) {
      this.pausedAt = this.ctx.currentTime;
      void this.ctx.suspend();
    }
  }

  resume() {
    this.paused = false;
    if (this.media) {
      if (this.media.ended) this.media.currentTime = 0;
      void this.media.play().catch(() => {});
    } else if (this.ctx) void this.ctx.resume();
  }

  stop() {
    this.voice?.stop();
    this.voice = null;
    this.media?.pause();
    this.media = null;
  }

  setVolume(value: number) {
    this.volume = value;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(value * 0.5, this.ctx.currentTime, 0.05);
    if (this.media) this.media.volume = value;
  }

  /** Seconds elapsed in the current track. */
  elapsed(): number {
    if (this.media) {
      const total = this.duration();
      return this.media.ended && total !== null ? total : this.media.currentTime;
    }
    if (!this.ctx || !this.voice) return 0;
    const now = this.paused ? this.pausedAt : this.ctx.currentTime;
    return Math.max(0, now - this.startedAt);
  }

  /** Real duration for file tracks, if known. */
  duration(): number | null {
    return this.media && Number.isFinite(this.media.duration) ? this.media.duration : null;
  }

  seek(seconds: number) {
    if (this.media) this.media.currentTime = seconds;
  }

  get seekable() {
    return Boolean(this.media);
  }
}
