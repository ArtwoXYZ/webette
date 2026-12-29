/** The score drives monophonic voices and one pair of blinks per four-beat bar. */
import { expect, test } from "bun:test";
import { audioSettings } from "../shared/audio-settings";
import { EFFECT_CYCLE_MS, LOOP_SECONDS } from "./music";
import {
  BASS_NOTES, CHORDS_NOTES, LEAD_NOTES, LOOP_TICKS, MUSIC_BPM, PLUCK_NOTES, TICKS_PER_QUARTER,
} from "./score";

test("the four original parts share a 25-bar loop with the LCD", () => {
  expect(MUSIC_BPM).toBe(134);
  expect(LOOP_SECONDS).toBeCloseTo(25 * 4 * 60 / 134, 7);
  expect(EFFECT_CYCLE_MS * 50).toBeCloseTo(LOOP_SECONDS * 1000, 5);
  const bar = TICKS_PER_QUARTER * 4;
  const parts = [LEAD_NOTES, BASS_NOTES, PLUCK_NOTES, CHORDS_NOTES];
  expect(parts.map(notes => notes[0]![0] / bar)).toEqual([0, 4, 4, 8]);
  expect(parts.map(notes => notes.length)).toEqual([185, 96, 89, 39]);
  expect(CHORDS_NOTES.at(-1)![0] + CHORDS_NOTES.at(-1)![2]).toBe(LOOP_TICKS);
});

test("no voice overlaps itself or runs past the loop", () => {
  const voices = [LEAD_NOTES, BASS_NOTES, PLUCK_NOTES];
  for (let i = 0; i < 3; i++) voices.push(CHORDS_NOTES.filter((_, n) => n % 3 === i));
  for (const voice of voices) {
    expect(voice.every(([at, key, duration], n) => {
      const next = voice[n + 1]?.[0] ?? LOOP_TICKS;
      return key > 0 && key <= 127 && duration > 0 && at >= 0 && at + duration <= next;
    })).toBe(true);
  }
  expect(CHORDS_NOTES.every(([at], i) => CHORDS_NOTES[i - i % 3]![0] === at)).toBe(true);
  // The final notes release on successive beats.
  expect(CHORDS_NOTES.slice(-3).map(([, , length]) => length / TICKS_PER_QUARTER)).toEqual([2, 3, 4]);
});

test("old profiles start on Console and a quiet profile stays quiet", () => {
  const defaults = { music: "console", volume: 60, muted: false } as const;
  expect(audioSettings()).toEqual(defaults);
  expect(audioSettings(null)).toEqual(defaults);
  expect(audioSettings({ music: "unknown", muted: "yes", volume: Number.NaN })).toEqual(defaults);
  expect(audioSettings({ music: "lofi", volume: 0, muted: true })).toEqual({ music: "lofi", volume: 0, muted: true });
  expect(audioSettings({ music: "off", volume: 65535 })).toEqual({ music: "off", volume: 100, muted: false });
  expect(audioSettings({ volume: -4 }).volume).toBe(0);
});
