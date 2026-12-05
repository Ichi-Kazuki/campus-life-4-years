/**
 * Generative background music, synthesized live (no audio files, nothing copyrighted).
 * A soft pad, a bass note and a sparse arpeggio over a four-chord loop that changes with the mood.
 */
import { audioContext } from './sound';

export type MusicMood = 'title' | 'spring' | 'summer' | 'fall' | 'winter' | 'exam' | 'ending';

/** Chords as MIDI note numbers (root first). */
const PROGRESSIONS: Record<MusicMood, number[][]> = {
  title: [
    [53, 57, 60, 64],
    [52, 55, 59, 62],
    [50, 53, 57, 60],
    [48, 52, 55, 59],
  ],
  spring: [
    [53, 57, 60, 64],
    [55, 59, 62, 65],
    [52, 55, 59, 62],
    [57, 60, 64, 67],
  ],
  summer: [
    [48, 52, 55, 59],
    [57, 60, 64, 67],
    [50, 53, 57, 60],
    [55, 59, 62, 65],
  ],
  fall: [
    [57, 60, 64, 67],
    [53, 57, 60, 64],
    [48, 52, 55, 59],
    [55, 59, 62, 65],
  ],
  winter: [
    [50, 53, 57, 60],
    [55, 59, 62, 65],
    [48, 52, 55, 59],
    [57, 60, 64, 67],
  ],
  exam: [
    [57, 60, 64, 67],
    [57, 60, 64, 66],
    [53, 57, 60, 64],
    [52, 56, 59, 62],
  ],
  ending: [
    [48, 52, 55, 59],
    [53, 57, 60, 64],
    [57, 60, 64, 67],
    [55, 59, 62, 65],
  ],
};

const TEMPO: Record<MusicMood, number> = { title: 70, spring: 76, summer: 82, fall: 72, winter: 66, exam: 88, ending: 68 };

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

let gain: GainNode | null = null;
let filter: BiquadFilterNode | null = null;
let timer: number | null = null;
let mood: MusicMood = 'title';
let enabled = false;
let volume = 0.5;
let nextTime = 0;
let step = 0;
let seed = 1;

function rand(): number {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

function voice(ctx: AudioContext, out: AudioNode, freq: number, start: number, dur: number, type: OscillatorType, peak: number, attack: number, detune = 0) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.detune.setValueAtTime(detune, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(out);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Schedules one eighth note at time t. */
function playStep(ctx: AudioContext, out: AudioNode, t: number) {
  const prog = PROGRESSIONS[mood];
  const beat = 60 / TEMPO[mood];
  const eighth = beat / 2;
  const bar = Math.floor(step / 8) % prog.length;
  const inBar = step % 8;
  const chord = prog[bar];

  if (inBar === 0) {
    // Pad: the whole chord, slow attack, held through the bar.
    for (const n of chord.slice(1)) {
      voice(ctx, out, midi(n), t, beat * 4.2, 'triangle', 0.035, 0.6, -6);
      voice(ctx, out, midi(n), t, beat * 4.2, 'sine', 0.03, 0.8, 7);
    }
    voice(ctx, out, midi(chord[0] - 12), t, beat * 1.8, 'sine', 0.11, 0.03);
  }
  if (inBar === 4) voice(ctx, out, midi(chord[0] - 12), t, beat * 1.6, 'sine', 0.07, 0.03);

  // Arpeggio: sparse plucks from the chord, an octave up, more often on the beat.
  const chance = inBar % 2 === 0 ? 0.6 : 0.28;
  if (rand() < chance) {
    const n = chord[Math.floor(rand() * chord.length)] + 12;
    voice(ctx, out, midi(n), t, eighth * 2.6, 'sine', 0.045, 0.01);
  }
  step += 1;
}

function tick() {
  const ctx = audioContext();
  if (!ctx || !gain) return;
  const ahead = 0.5;
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ctx.currentTime + ahead) {
    playStep(ctx, filter!, nextTime);
    nextTime += 60 / TEMPO[mood] / 2;
  }
}

function start() {
  const ctx = audioContext();
  if (!ctx) return;
  if (!gain) {
    gain = ctx.createGain();
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    filter.connect(gain).connect(ctx.destination);
    gain.gain.value = 0.0001;
  }
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.55), ctx.currentTime, 0.8);
  if (timer === null) {
    nextTime = ctx.currentTime + 0.1;
    timer = window.setInterval(tick, 120);
  }
}

function stop() {
  const ctx = audioContext();
  if (gain && ctx) gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

/** Browsers start audio only after a user gesture; start music on the first one. */
let armed = false;
function armGesture() {
  if (armed || typeof window === 'undefined') return;
  armed = true;
  const go = () => {
    window.removeEventListener('pointerdown', go);
    window.removeEventListener('keydown', go);
    if (enabled) start();
  };
  window.addEventListener('pointerdown', go);
  window.addEventListener('keydown', go);
}

export function configureMusic(opts: { enabled: boolean; volume: number; mood: MusicMood }): void {
  const moodChanged = opts.mood !== mood;
  enabled = opts.enabled && opts.volume > 0;
  volume = opts.volume;
  if (moodChanged) {
    mood = opts.mood;
    step = 0;
  }
  if (typeof window === 'undefined') return;
  if (!enabled) {
    stop();
    return;
  }
  const ctx = audioContext();
  if (!ctx || ctx.state !== 'running') {
    armGesture();
    if (ctx) void ctx.resume().then(() => enabled && start()).catch(() => undefined);
    return;
  }
  start();
}
