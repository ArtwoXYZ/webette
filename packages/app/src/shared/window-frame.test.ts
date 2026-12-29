import { describe, expect, test } from "bun:test";
import {
  fitsWorkArea, getInitialWindowFrame, getResizedFrame, getWorkArea, type WindowFrame,
} from "./window-frame";

const frame = (width: number, height: number): WindowFrame => ({
  x: 100,
  y: 80,
  width,
  height,
});

describe("opening the console", () => {
  test("centers the full console on a large desktop", () => {
    expect(getInitialWindowFrame(frame(1920, 1080), true)).toEqual({
      x: 510, y: 245, width: 1100, height: 750,
    });
  });

  test("leaves room for the Windows taskbar and the macOS menu bar and dock", () => {
    expect(getInitialWindowFrame({ x: 0, y: 0, width: 1024, height: 720 }, true)).toEqual({
      x: 16, y: 16, width: 992, height: 688,
    });
    expect(getInitialWindowFrame({ x: 0, y: 24, width: 1024, height: 679 }, true)).toEqual({
      x: 16, y: 40, width: 992, height: 647,
    });
  });

  test("respects negative origins and leaves space for a Linux title bar", () => {
    expect(getInitialWindowFrame({ x: -1280, y: -768, width: 1280, height: 768 }, false)).toEqual({
      x: -1190, y: -736, width: 1100, height: 704,
    });
  });

  test("fits portrait, very short and tiny work areas", () => {
    for (const area of [frame(412, 860), frame(1920, 440), frame(280, 240), frame(250, 220)]) {
      const start = getInitialWindowFrame(area, true);
      expect(fitsWorkArea(start, area)).toBe(true);
      expect(start.width / start.height).toBeLessThanOrEqual(1100 / 470);
    }
  });

  test("rejects clipped or empty native frames and tolerates DPI rounding", () => {
    const area = { x: 0, y: 0, width: 1024, height: 720 };
    expect(fitsWorkArea(frame(1100, 750), area)).toBe(false);
    expect(fitsWorkArea(frame(0, 0), area)).toBe(false);
    expect(fitsWorkArea({ ...area, x: -1, y: 1 }, area)).toBe(true);
    expect(fitsWorkArea({ ...area, x: -2 }, area)).toBe(false);
    expect(fitsWorkArea({ ...area, y: 2 }, area)).toBe(false);
  });

  test("prefers the work area, then the bounds, then native placement", () => {
    const bounds = frame(1024, 768);
    const workArea = frame(1024, 720);
    expect(getWorkArea({ workArea, bounds })).toEqual(workArea);
    expect(getWorkArea({ workArea: frame(0, 0), bounds })).toEqual(bounds);
    expect(getWorkArea({ bounds: frame(NaN, 10) })).toBeUndefined();
    expect(getWorkArea({})).toBeUndefined();
  });
});

describe("frameless window resize constraints", () => {
  test("keeps the maximum landscape frame", () => {
    expect(getResizedFrame(frame(900, 600), "se", 500, 500)).toEqual({
      x: 100,
      y: 80,
      width: 1100,
      height: 750,
    });
  });

  test("prevents a landscape frame from becoming flatter than 1100:470", () => {
    expect(getResizedFrame(frame(1100, 750), "n", 0, 500)).toEqual({
      x: 100,
      y: 360,
      width: 1100,
      height: 470,
    });
  });

  test("keeps the opposite edge anchored at minimum width", () => {
    expect(getResizedFrame(frame(500, 700), "w", 400, 0)).toEqual({
      x: 320,
      y: 80,
      width: 280,
      height: 700,
    });
  });

  test("accepts the minimum portrait ratio", () => {
    expect(getResizedFrame(frame(280, 500), "n", 0, 140)).toEqual({
      x: 100,
      y: 220,
      width: 280,
      height: 360,
    });
  });

  test("keeps the transition between portrait and landscape traversable", () => {
    expect(getResizedFrame(frame(280, 500), "n", 0, 141)).toEqual({
      x: 100,
      y: 221,
      width: 280,
      height: 359,
    });
  });

  test("allows the global minimum landscape frame", () => {
    expect(getResizedFrame(frame(500, 400), "nw", 500, 500)).toEqual({
      x: 320,
      y: 240,
      width: 280,
      height: 240,
    });
  });
});
