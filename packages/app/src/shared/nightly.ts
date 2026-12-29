/** Nightly has its own installer, profile and update feed. */
export const NIGHTLY = {
  name: "Webette Nightly",
  identifier: "org.webette.desktop.nightly",
  baseUrl: "https://github.com/ArtwoXYZ/webette/releases/download/nightly",
  page: "https://github.com/ArtwoXYZ/webette/releases/tag/nightly",
};

export function nightlyNumber(version: string): number | undefined {
  const match = /^\d{4}\.\d+\.\d+-nightly\.([1-9]\d*)$/.exec(version);
  const number = Number(match?.[1]);
  return Number.isSafeInteger(number) ? number : undefined;
}

export type UpdateAction = "check" | "download" | "restart";
export type UpdateResult =
  | { status: "current" | "failed" | "busy" | "restarting" }
  | { status: "available" | "ready"; number: number };
