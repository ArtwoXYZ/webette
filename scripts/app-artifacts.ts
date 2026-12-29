/**
 * Desktop app builds: how the files people download are named.
 *
 * Electrobun names its outputs after each platform
 * (`linux-x64-Webette-Setup.tar.gz`). People get one file per
 * system, named after webette and its version
 * (`webette-v2026.10.0-linux-x64.tar.gz`).
 */

import { tagForVersion } from "./release";

/** Where `electrobun build` leaves its outputs, and where ours stay. */
export const ARTIFACT_FOLDER = "packages/app/artifacts";

interface Distributable {
  /** The file Electrobun produces for this system. */
  built: string;
  /** The name it is published under. */
  published: string;
}

// Electrobun's installer for each system: a disk image on macOS, a zip
// holding the setup program on Windows, a self-extracting installer in a
// tarball on Linux.
const SYSTEMS: Record<string, { electrobun: string; name: string; ext: string }> = {
  darwin: { electrobun: "macos", name: "macos", ext: "dmg" },
  win32: { electrobun: "win", name: "windows", ext: "zip" },
  linux: { electrobun: "linux", name: "linux", ext: "tar.gz" },
};

/** `platform` and `arch` as Node reports them (`process.platform`, `process.arch`). */
export function distributableFor(version: string, platform: string, arch: string, nightly = false): Distributable {
  const system = SYSTEMS[platform];
  if (!system) {
    throw new Error(`webette has no desktop build for "${platform}".`);
  }
  const name = nightly ? "WebetteNightly" : "Webette";
  const setup = platform === "darwin" ? "" : "-Setup";
  return {
    built: `${system.electrobun}-${arch}-${name}${setup}.${system.ext}`,
    published: `webette-${nightly ? "nightly" : tagForVersion(version)}-${system.name}-${arch}.${system.ext}`,
  };
}

/** These names are part of Electrobun's download protocol. */
export function nightlyFiles(platform: string, arch: string) {
  const system = SYSTEMS[platform];
  if (!system) throw new Error(`No Nightly for "${platform}".`);
  const prefix = `stable-${system.electrobun}-${arch}`;
  return {
    bundle: `${prefix}-WebetteNightly${platform === "darwin" ? ".app" : ""}.tar.zst`,
    checksum: `${prefix}-checksum.json`,
    manifest: `${prefix}-update.json`,
  };
}
