/** Render Artwo's score once. The audio device keeps time even in a background window. */
import {
  BASS_NOTES, CHORDS_NOTES, LEAD_NOTES, LOOP_TICKS, MUSIC_BPM, PLUCK_NOTES, TICKS_PER_QUARTER,
} from "./score";

const SECONDS_PER_TICK = 60 / MUSIC_BPM / TICKS_PER_QUARTER;
export const LOOP_SECONDS = LOOP_TICKS * SECONDS_PER_TICK;
export const EFFECT_CYCLE_MS = 120_000 / MUSIC_BPM;

export async function renderMusicLoop(sampleRate: number): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(1, Math.round(LOOP_SECONDS * sampleRate), sampleRate);

  // One oscillator per monophonic part. Creating one per note added several
  // seconds to startup. The short attack and release avoid clicks at rests.
  function voice(notes: typeof LEAD_NOTES, type: OscillatorType, level: number, attack: number, hold: number, release: number) {
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = type;
    const envelope = gain.gain;
    envelope.value = 0;
    for (const [tick, key, ticks] of notes) {
      const start = tick * SECONDS_PER_TICK;
      const duration = ticks * SECONDS_PER_TICK;
      const end = start + duration;
      osc.frequency.setValueAtTime(440 * 2 ** ((key - 69) / 12), start);
      envelope.setValueAtTime(0, start);
      envelope.linearRampToValueAtTime(level, start + attack);
      envelope.exponentialRampToValueAtTime(level * hold, end - Math.min(release, duration / 2));
      envelope.linearRampToValueAtTime(0, end);
    }
    osc.connect(gain);
    gain.connect(offline.destination);
    osc.start();
  }

  voice(LEAD_NOTES, "square", 0.018, 0.003, 0.7, 0.028);
  voice(BASS_NOTES, "triangle", 0.034, 0.006, 0.54, 0.046);
  voice(PLUCK_NOTES, "triangle", 0.021, 0.002, 0.055, 0.025);
  // Each chord in the export is a simultaneous three-note group.
  for (let i = 0; i < 3; i++) {
    voice(CHORDS_NOTES.filter((_, n) => n % 3 === i), "sine", 0.0048, 0.064, 0.52, 0.16);
  }
  return offline.startRendering();
}

/** The recording has three passes. Play the quiet opening once, then
 * loop the two passes with a continuous tail. Leave the file untouched. */
export async function loadRecording(audio: BaseAudioContext): Promise<AudioBuffer> {
  const response = await fetch("assets/webette-digital.mp3");
  if (!response.ok) throw new Error("Missing console recording");
  const buffer = await audio.decodeAudioData(await response.arrayBuffer());
  const first = Math.round(LOOP_SECONDS * buffer.sampleRate);
  const last = Math.round(3 * LOOP_SECONDS * buffer.sampleRate);
  if (buffer.length < last) throw new Error("Incomplete console recording");

  // Join the last 20 ms to the samples immediately before the loop start.
  const blend = Math.round(0.02 * buffer.sampleRate);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let n = 1; n <= blend; n++) {
      const weight = n / blend;
      data[last - n] = weight * data[last - n]! + (1 - weight) * data[first - n]!;
    }
  }
  return buffer;
}
