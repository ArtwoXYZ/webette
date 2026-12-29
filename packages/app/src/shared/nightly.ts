/** Nightly has its own installer, profile and update feed. */
export const NIGHTLY = {
  name: "Webette Nightly",
  identifier: "org.webette.desktop.nightly",
  baseUrl: "https://github.com/ArtwoXYZ/webette/releases/download/nightly",
  page: "https://github.com/ArtwoXYZ/webette/releases/tag/nightly",
};

/** A compact calendar date keeps the prerelease suffix valid even in January. */
export function parseNightly(version: string) {
  const match = /^\d{4}\.\d+\.\d+-nightly\.(\d{4})(\d{2})(\d{2})\.([1-9]\d*)$/.exec(version);
  if (!match) return;
  const [, year, month, day, value] = match;
  const date = `${year}-${month}-${day}`;
  const time = Date.parse(date);
  const sequence = Number(value);
  if (!Number.isSafeInteger(sequence) || !Number.isFinite(time) ||
      new Date(time).toISOString().slice(0, 10) !== date) return;
  return { date, sequence, label: `${year}.${month}.${day}.${sequence}` };
}

export function desktopVersion(base: string, edition?: string): string {
  if (!edition) return base;
  const [year, month, day, sequence] = edition.split(".");
  const version = `${base}-nightly.${year}${month}${day}.${sequence}`;
  if (parseNightly(version)?.label !== edition) throw new Error("Expected a Nightly edition like 2026.12.29.2.");
  return version;
}

export type UpdateAction = "check" | "download" | "restart";
export type UpdateResult =
  | { status: "current" | "failed" | "busy" | "restarting" }
  | { status: "available" | "ready"; edition: string };
