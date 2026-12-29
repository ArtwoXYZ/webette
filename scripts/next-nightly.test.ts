/** Nightly labels are calendar editions, regardless of workflow attempts. */
import { expect, test } from "bun:test";
import { desktopVersion, parseNightly } from "../packages/app/src/shared/nightly";
import { nextNightly } from "./next-nightly";

test("one date for all three installers and as many editions as the day needs", () => {
  const now = new Date("2026-12-29T11:00:00Z");
  const base = "2026.10.0";
  expect(desktopVersion(base)).toBe(base);
  expect(nextNightly(null, now)).toBe("2026.12.29.1");
  const previous = desktopVersion(base, "2026.12.29.1");
  expect(previous).toBe("2026.10.0-nightly.20261229.1");
  expect(nextNightly(previous, now)).toBe("2026.12.29.2");
  expect(nextNightly(previous, now)).toBe("2026.12.29.2");
  expect(nextNightly(desktopVersion(base, "2026.12.29.9"), now)).toBe("2026.12.29.10");
});

test("Paris midnight resets the counter in summer and winter", () => {
  const last = "2026.10.0-nightly.20261231.24";
  expect(nextNightly(last, new Date("2026-12-31T22:59:59Z"))).toBe("2026.12.31.25");
  expect(nextNightly(last, new Date("2026-12-31T23:00:00Z"))).toBe("2027.01.01.1");
  expect(nextNightly(null, new Date("2027-07-12T22:00:00Z"))).toBe("2027.07.13.1");
  expect(parseNightly(desktopVersion("2027.1.0", "2027.01.01.1"))?.label).toBe("2027.01.01.1");
});

test("a future or unreadable edition never resets the publication counter", () => {
  const now = new Date("2026-12-29T10:00:00Z");
  for (const edition of ["2026.02.29.1", "2026.12.29.0", "2026.12.29.02", "20", "2026.12.29.1.1"]) {
    expect(() => desktopVersion("2026.10.0", edition)).toThrow();
  }
  expect(() => nextNightly("2026.10.0-nightly.20261230.1", now)).toThrow();
  expect(() => nextNightly("2026.10.0", now)).toThrow();
});
