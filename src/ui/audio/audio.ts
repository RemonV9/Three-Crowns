// All sound is generated with the Web Audio API (no audio files), in the
// same spirit as the code-generated art. Works in browsers and Capacitor.

import { readJson, writeJson } from '../storage';

export type Sfx =
  | 'tap'
  | 'hit'
  | 'crit'
  | 'stratagem'
  | 'heal'
  | 'shield'
  | 'defeated'
  | 'victory'
  | 'defeat'
  | 'plop'
  | 'coin'
  | 'summon'
  | 'reveal3'
  | 'reveal4'
  | 'reveal5'
  | 'wave'
  | 'oath'
  | 'levelUp'
  | 'slide';

export type Track = 'town' | 'battle' | 'none';

export interface AudioPrefs {
  music: boolean;
  sound: boolean;
}

const PREFS_KEY = 'three-crowns.audio';

let ctx: AudioContext | null = null;
let master: GainNode;
let sfxBus: GainNode;
let musicBus: GainNode;
let noiseBuffer: AudioBuffer;
let prefs: AudioPrefs = { music: true, sound: true, ...((readJson(PREFS_KEY) as Partial<AudioPrefs>) ?? {}) };

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = 0.8;
  master.connect(ctx.destination);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = prefs.sound ? 0.6 : 0;
  sfxBus.connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = prefs.music ? 0.22 : 0;
  musicBus.connect(master);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

/** Call from a user gesture: browsers only allow audio after one. */
export function unlockAudio(): void {
  const c = ensure();
  if (c && c.state === 'suspended') void c.resume();
}

export function getAudioPrefs(): AudioPrefs {
  return prefs;
}

export function setAudioPrefs(next: AudioPrefs): void {
  prefs = next;
  writeJson(PREFS_KEY, next);
  if (!ctx) return;
  sfxBus.gain.setTargetAtTime(next.sound ? 0.6 : 0, ctx.currentTime, 0.05);
  musicBus.gain.setTargetAtTime(next.music ? 0.22 : 0, ctx.currentTime, 0.2);
}

// ------------------------------------------------------------ building blocks

interface ToneOpts {
  freq: number;
  to?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  at?: number;
  attack?: number;
  bus?: GainNode;
}

function tone({ freq, to, dur, type = 'sine', gain = 0.3, at = 0, attack = 0.005, bus }: ToneOpts): void {
  const c = ctx!;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(bus ?? sfxBus);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur: number, freq: number, gain = 0.3, at = 0, q = 1, sweepTo?: number): void {
  const c = ctx!;
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, t);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  filter.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(sfxBus);
  src.start(t);
  src.stop(t + dur + 0.05);
}

const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0];
const note = (i: number) => PENTA[((i % 5) + 5) % 5]! * 2 ** Math.floor(i / 5);

// ---------------------------------------------------------------- sound effects

export function play(sfx: Sfx): void {
  if (!prefs.sound) return;
  const c = ensure();
  if (!c || c.state !== 'running') return;
  switch (sfx) {
    case 'tap':
      tone({ freq: 880, to: 1200, dur: 0.05, type: 'triangle', gain: 0.12 });
      break;
    case 'slide':
      noise(0.3, 700, 0.1, 0.02, 0.7, 2200);
      tone({ freq: 140, to: 90, dur: 0.08, gain: 0.12, at: 0.3 });
      break;
    case 'hit':
      noise(0.09, 1400, 0.35, 0, 0.8);
      tone({ freq: 150, to: 60, dur: 0.12, gain: 0.35 });
      break;
    case 'crit':
      noise(0.14, 2400, 0.45, 0, 0.7);
      tone({ freq: 180, to: 50, dur: 0.18, gain: 0.45 });
      tone({ freq: 1320, dur: 0.12, type: 'triangle', gain: 0.15, at: 0.02 });
      break;
    case 'stratagem':
      noise(0.45, 300, 0.25, 0, 1.2, 3000);
      [0, 2, 4, 7].forEach((n, i) => tone({ freq: note(n + 5), dur: 0.35, type: 'triangle', gain: 0.14, at: 0.08 * i }));
      break;
    case 'heal':
      tone({ freq: note(7), dur: 0.3, gain: 0.15 });
      tone({ freq: note(9), dur: 0.35, gain: 0.13, at: 0.08 });
      break;
    case 'shield':
      tone({ freq: 520, to: 560, dur: 0.35, type: 'triangle', gain: 0.14 });
      tone({ freq: 1040, dur: 0.25, gain: 0.06, at: 0.03 });
      break;
    case 'defeated':
      tone({ freq: 320, to: 90, dur: 0.3, type: 'square', gain: 0.08 });
      break;
    case 'victory':
      [0, 2, 4, 5, 7, 10].forEach((n, i) => tone({ freq: note(n + 5), dur: 0.35, type: 'triangle', gain: 0.18, at: 0.11 * i }));
      [5, 7, 9].forEach((n) => tone({ freq: note(n + 5), dur: 1.1, type: 'sine', gain: 0.1, at: 0.7 }));
      break;
    case 'defeat':
      [4, 3, 1, 0].forEach((n, i) => tone({ freq: note(n + 3), dur: 0.45, type: 'triangle', gain: 0.15, at: 0.22 * i }));
      break;
    case 'plop':
      tone({ freq: 500, to: 900, dur: 0.08, gain: 0.25 });
      tone({ freq: 1300, dur: 0.06, type: 'triangle', gain: 0.1, at: 0.06 });
      break;
    case 'coin':
      tone({ freq: 1568, dur: 0.12, type: 'triangle', gain: 0.15 });
      tone({ freq: 2093, dur: 0.25, type: 'triangle', gain: 0.13, at: 0.07 });
      break;
    case 'summon':
      noise(1.1, 200, 0.2, 0, 1.5, 2500);
      tone({ freq: 110, to: 220, dur: 1.1, type: 'sawtooth', gain: 0.05 });
      break;
    case 'reveal3':
      tone({ freq: note(9), dur: 0.5, type: 'triangle', gain: 0.18 });
      break;
    case 'reveal4':
      [7, 9, 12].forEach((n, i) => tone({ freq: note(n), dur: 0.6, type: 'triangle', gain: 0.17, at: 0.09 * i }));
      break;
    case 'reveal5':
      [5, 7, 9, 10, 12, 14, 15].forEach((n, i) => tone({ freq: note(n), dur: 0.7, type: 'triangle', gain: 0.17, at: 0.07 * i }));
      noise(1.2, 6000, 0.08, 0.3, 0.5);
      break;
    case 'wave':
      [0, 0.18, 0.36].forEach((at) => tone({ freq: 120, to: 55, dur: 0.22, gain: 0.4, at }));
      break;
    case 'oath':
      [0, 4, 7, 9, 12].forEach((n, i) => tone({ freq: note(n + 5), dur: 0.8, type: 'sine', gain: 0.14, at: 0.06 * i }));
      noise(0.6, 4000, 0.1, 0.1, 0.6);
      break;
    case 'levelUp':
      [0, 2, 4, 7].forEach((n, i) => tone({ freq: note(n + 10), dur: 0.25, type: 'triangle', gain: 0.14, at: 0.06 * i }));
      break;
  }
}

// ------------------------------------------------------------------- music

let currentTrack: Track = 'none';
let timer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let stepIndex = 0;
let melody = 7;

function scheduleStep(track: Track, t: number): void {
  const c = ctx!;
  const beat = track === 'battle' ? 0.2 : 0.42;
  const at = t - c.currentTime;
  const bar = Math.floor(stepIndex / 8) % 4;
  const roots = track === 'battle' ? [0, 0, 3, 4] : [0, 3, 4, 2];
  const root = roots[bar]!;
  if (stepIndex % 8 === 0) tone({ freq: note(root) / 2, dur: beat * 8, type: 'sine', gain: 0.5, at, attack: 0.08, bus: musicBus });
  if (track === 'battle') {
    if (stepIndex % 2 === 0) tone({ freq: 90, to: 45, dur: 0.12, gain: 0.5, at, bus: musicBus });
    if (stepIndex % 4 === 2) {
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const g = c.createGain();
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      src.connect(g).connect(musicBus);
      src.start(t);
      src.stop(t + 0.1);
    }
  }
  // A wandering pentatonic melody, now and then resting.
  const restChance = track === 'battle' ? 0.25 : 0.45;
  if (Math.random() > restChance) {
    melody = Math.max(5, Math.min(14, melody + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]!));
    tone({ freq: note(melody), dur: beat * 1.6, type: 'triangle', gain: track === 'battle' ? 0.32 : 0.38, at, bus: musicBus });
  }
  stepIndex += 1;
  nextTime = t + beat;
}

/** Switches the background music (a gentle loop for the town and menus, a driving one for battle). */
export function setMusic(track: Track): void {
  if (track === currentTrack) return;
  currentTrack = track;
  if (timer) clearInterval(timer);
  timer = null;
  if (track === 'none') return;
  const c = ensure();
  if (!c) return;
  nextTime = c.currentTime + 0.1;
  stepIndex = 0;
  timer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    while (nextTime < ctx.currentTime + 0.3) scheduleStep(currentTrack, Math.max(nextTime, ctx.currentTime + 0.02));
  }, 100);
}
