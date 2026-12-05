/**
 * Tiny synthesized sound effects (no audio assets, nothing copyrighted).
 * To use a real file later, call registerSoundFile('name', '/sounds/name.mp3').
 */
export type SoundName =
  | 'click'
  | 'select'
  | 'deselect'
  | 'confirm'
  | 'week'
  | 'success'
  | 'fail'
  | 'achievement'
  | 'coin'
  | 'page'
  | 'fanfare';

type Synth = (ctx: AudioContext, out: GainNode, t: number) => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let volume = 0.5;
const files = new Map<string, HTMLAudioElement>();

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  master!.gain.value = volume * 0.6;
  return { ctx, out: master! };
}

function tone(c: AudioContext, out: GainNode, freq: number, start: number, dur: number, type: OscillatorType = 'sine', peak = 0.3) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function noise(c: AudioContext, out: GainNode, start: number, dur: number, peak = 0.08) {
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const g = c.createGain();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, start);
  filter.frequency.exponentialRampToValueAtTime(2400, start + dur);
  g.gain.setValueAtTime(peak, start);
  src.buffer = buffer;
  src.connect(filter).connect(g).connect(out);
  src.start(start);
}

const SYNTHS: Record<SoundName, Synth> = {
  click: (c, o, t) => tone(c, o, 880, t, 0.05, 'triangle', 0.12),
  select: (c, o, t) => {
    tone(c, o, 660, t, 0.07, 'triangle', 0.14);
    tone(c, o, 990, t + 0.045, 0.08, 'triangle', 0.12);
  },
  deselect: (c, o, t) => {
    tone(c, o, 740, t, 0.06, 'triangle', 0.1);
    tone(c, o, 520, t + 0.04, 0.08, 'triangle', 0.09);
  },
  confirm: (c, o, t) => [523, 659, 784].forEach((f, i) => tone(c, o, f, t + i * 0.06, 0.18, 'sine', 0.18)),
  week: (c, o, t) => {
    noise(c, o, t, 0.22, 0.05);
    tone(c, o, 392, t + 0.05, 0.25, 'sine', 0.12);
    tone(c, o, 587, t + 0.12, 0.3, 'sine', 0.1);
  },
  success: (c, o, t) => [523, 659, 784, 1047].forEach((f, i) => tone(c, o, f, t + i * 0.07, 0.3, 'triangle', 0.16)),
  fail: (c, o, t) => [440, 370, 311].forEach((f, i) => tone(c, o, f, t + i * 0.1, 0.28, 'sine', 0.14)),
  achievement: (c, o, t) => {
    [1047, 1319, 1568, 2093].forEach((f, i) => tone(c, o, f, t + i * 0.05, 0.6, 'sine', 0.12));
    tone(c, o, 523, t, 0.8, 'triangle', 0.08);
  },
  coin: (c, o, t) => {
    tone(c, o, 988, t, 0.07, 'square', 0.06);
    tone(c, o, 1319, t + 0.06, 0.2, 'square', 0.06);
  },
  page: (c, o, t) => noise(c, o, t, 0.18, 0.04),
  fanfare: (c, o, t) => {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => tone(c, o, f, t + i * 0.11, i === notes.length - 1 ? 0.9 : 0.22, 'triangle', 0.15));
  },
};

/** The shared AudioContext (created on first use), for the music engine. */
export function audioContext(): AudioContext | null {
  return audio()?.ctx ?? null;
}

export function configureSound(opts: { enabled: boolean; volume: number }): void {
  enabled = opts.enabled;
  volume = opts.volume;
}

export function registerSoundFile(name: SoundName, url: string): void {
  if (typeof Audio === 'undefined') return;
  files.set(name, new Audio(url));
}

export function playSound(name: SoundName): void {
  if (!enabled || volume <= 0) return;
  const file = files.get(name);
  if (file) {
    file.volume = volume;
    file.currentTime = 0;
    void file.play().catch(() => undefined);
    return;
  }
  const a = audio();
  if (!a) return;
  try {
    SYNTHS[name](a.ctx, a.out, a.ctx.currentTime + 0.005);
  } catch {
    // Audio is decoration; never let it break the game.
  }
}
