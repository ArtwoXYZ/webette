/**
 * Console transport and 8-bit sound effects (Web Audio).
 *
 * Webviews may block audio before the first user gesture: every
 * play is best-effort and the UI never depends on it.
 */

import { audioSettings, type AudioSettings, type Music } from "../shared/audio-settings";
import { loadRecording, LOOP_SECONDS, renderMusicLoop } from "./music";

let ctx: AudioContext | null = null;
let effects: GainNode | undefined;
let settings = audioSettings();

export const getAudio = (): Readonly<AudioSettings> => settings;

function audioContext(): AudioContext | null {
  try {
    if (typeof AudioContext === "undefined") return null;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    // A disconnected or missing audio device should never prevent a click.
    return null;
  }
}

/**
 * Warm the AudioContext up (resume is async): call it early so the
 * context is already running when the first sound plays.
 */
export async function ensureAudioReady(): Promise<boolean> {
  try {
    if (typeof AudioContext === "undefined") return false;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") await ctx.resume();
    return ctx.state === "running";
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return settings.muted;
}

interface Note {
  freq: number;
  at: number;
  duration: number;
  volume?: number;
  type?: OscillatorType;
}

function effectOutput() {
  if (settings.muted) return;
  const audio = audioContext();
  if (!audio) return;
  // Scheduling on a suspended context would queue the notes and fire
  // them all at once on the first user gesture; skip instead.
  if (audio.state !== "running") return;
  // Autoplay may have blocked startMusic() during boot: catch up as
  // soon as a sound actually plays (first user gesture).
  if (musicWanted && !playing && !pending && !failed) resumeMusic();
  if (!effects) {
    effects = audio.createGain();
    effects.connect(audio.destination);
  }
  return { audio, effects };
}

function playNotes(notes: Note[]): void {
  const output = effectOutput();
  if (!output) return;
  const { audio, effects } = output;
  const now = audio.currentTime;
  for (const note of notes) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = note.type ?? "square";
    osc.frequency.value = note.freq;
    const volume = note.volume ?? 0.06;
    const start = now + note.at;
    const end = start + note.duration;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    osc.connect(gain);
    gain.connect(effects);
    osc.start(start);
    osc.stop(end);
  }
}

/** Power-on jingle: quick ascending arpeggio. */
export function playBoot(): void {
  playNotes([
    { freq: 523.25, at: 0, duration: 0.09 }, // C5
    { freq: 659.25, at: 0.09, duration: 0.09 }, // E5
    { freq: 783.99, at: 0.18, duration: 0.09 }, // G5
    { freq: 1046.5, at: 0.27, duration: 0.22, volume: 0.07 }, // C6
  ]);
}

/** Invalid action: short descending buzz. */
export function playError(): void {
  playNotes([
    { freq: 220, at: 0, duration: 0.1, volume: 0.07 },
    { freq: 164.81, at: 0.1, duration: 0.16, volume: 0.07 },
  ]);
}

/** Confirmation blip (folder mounted, server ready…). */
export function playSuccess(): void {
  playNotes([
    { freq: 783.99, at: 0, duration: 0.08 }, // G5
    { freq: 1046.5, at: 0.08, duration: 0.18, volume: 0.07 }, // C6
  ]);
}

/** Tiny click for regular interactions. */
export function playClick(): void {
  playNotes([{ freq: 880, at: 0, duration: 0.05, volume: 0.04 }]);
}

/** The console's confirmation, with a rounder low voice and a short shimmer. */
export function playCartridgeReady(): void {
  playNotes([
    { freq: 659.25, at: 0, duration: 0.1, volume: 0.045 },
    { freq: 783.99, at: 0.055, duration: 0.12, volume: 0.05 },
    { freq: 1046.5, at: 0.115, duration: 0.32, volume: 0.05 },
    { freq: 523.25, at: 0.115, duration: 0.38, volume: 0.075, type: "triangle" },
    { freq: 2093, at: 0.17, duration: 0.26, volume: 0.025, type: "sine" },
  ]);
}

/** Plastic catches, a scrape along the guides and the stop on the way out. */
export function playCartridge(action: "insert" | "eject"): void {
  const output = effectOutput();
  if (!output) return;
  const { audio, effects } = output;
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, Math.ceil(rate * (action === "insert" ? 0.06 : 0.24)), rate);
  const samples = buffer.getChannelData(0);
  function tap(at: number, pitch: number, level: number) {
    const start = Math.round(at * rate);
    for (let i = start; i < Math.min(samples.length, start + rate * 0.05); i++) {
      const t = (i - start) / rate;
      const strike = (Math.random() - 0.5) * 0.34 * Math.exp(-t * 290);
      const phase = 2 * Math.PI * pitch * t;
      const body = Math.sin(phase) + 0.6 * Math.sin(2.8 * phase);
      samples[i] = samples[i]! + level * (strike + 0.046 * body * Math.exp(-t * 145));
    }
  }
  if (action === "insert") {
    tap(0, 465, 1);
    tap(0.009, 610, 0.8);
  } else {
    tap(0, 870, 0.64);
    tap(0.018, 1080, 0.54);
    // The catches clear the case after 45 ms. The case then slides up.
    let friction = 0;
    for (let i = Math.ceil(0.045 * rate); i < 0.175 * rate; i++) {
      const progress = (i / rate - 0.045) / 0.13;
      friction = friction * 0.78 + (Math.random() - 0.5) * 0.032;
      samples[i] = friction * Math.sin(Math.PI * progress);
    }
    tap(0.172, 355, 0.73);
    tap(0.191, 510, 0.26);
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(effects);
  source.start();
}

// ── Background music ────────────────────────────────────────────

let musicWanted = false;
let pausedAt = 0;
let cache: { music: Music; buffer: Promise<AudioBuffer> } | undefined;
let playing: { source: AudioBufferSourceNode; gain: GainNode; start: number; offset: number } | undefined;
let pending: { startAt: number } | undefined;
let failed = false;

/** Wait for the current choice so an unavailable codec can be reported in Settings. */
export async function musicLoaded() {
  try {
    await cache?.buffer;
    return !failed;
  } catch {
    return false;
  }
}

function playhead() {
  const elapsed = playing && ctx ? playing.offset + Math.max(0, ctx.currentTime - playing.start) : pausedAt;
  return elapsed % LOOP_SECONDS;
}

// The stereo recording is mastered louder than the mono chip voices.
function level() {
  return settings.volume / 60 * (settings.music === "lofi" ? 0.06 : 1);
}

function stopMusic() {
  pending = undefined;
  if (!playing || !ctx) return;
  pausedAt = playhead();
  playing.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.004);
  playing.source.stop(ctx.currentTime + 0.025);
  playing = undefined;
}

function resumeMusic(delay = 0) {
  if (!musicWanted || settings.music === "off" || settings.muted || playing || pending) return;
  const audio = audioContext();
  if (!audio || audio.state !== "running") return;
  const { music } = settings;
  const startAt = audio.currentTime + delay;
  if (cache?.music !== music) {
    // Only keep the selected mix in memory. Load the MP3 on demand.
    const buffer = music === "lofi" ? loadRecording(audio) : renderMusicLoop(audio.sampleRate);
    cache = { music, buffer };
  }
  failed = false;
  const request = { startAt };
  pending = request;
  void cache.buffer.then(buffer => {
    // The listener may have muted or switched tracks while we decoded.
    if (pending !== request) return;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    if (music === "lofi") {
      source.loopStart = LOOP_SECONDS;
      source.loopEnd = 3 * LOOP_SECONDS;
    }
    const gain = audio.createGain();
    const start = Math.max(request.startAt, audio.currentTime);
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(level(), start, 0.005);
    source.connect(gain);
    gain.connect(audio.destination);
    source.start(start, pausedAt);
    playing = { source, gain, start, offset: pausedAt };
    pending = undefined;
  }).catch(() => {
    if (pending !== request) return;
    failed = true;
    pending = undefined;
    cache = undefined;
  });
}

export function configureAudio(next: AudioSettings) {
  const changed = next.music !== settings.music;
  if (changed || next.muted || next.music === "off") stopMusic();
  settings = next;
  if (effects && ctx) effects.gain.setTargetAtTime(next.muted ? 0 : 1, ctx.currentTime, 0.004);
  if (playing && ctx) playing.gain.gain.setTargetAtTime(level(), ctx.currentTime, 0.01);
  if (changed) {
    cache = undefined;
    failed = false;
  }
  resumeMusic();
}

export function startMusic(delaySeconds = 0) {
  musicWanted = true;
  resumeMusic(delaySeconds);
}

export function endMusic() {
  musicWanted = false;
  stopMusic();
}
