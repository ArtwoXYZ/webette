import { describe, expect, test } from "bun:test";
import { distributableFor, nightlyFiles } from "./app-artifacts";

describe("distributableFor", () => {
  test("names one file per system after webette and its version", () => {
    expect(distributableFor("2026.10.0", "linux", "x64")).toEqual({
      built: "linux-x64-Webette-Setup.tar.gz",
      published: "webette-v2026.10.0-linux-x64.tar.gz",
    });
    expect(distributableFor("2026.10.0", "win32", "x64")).toEqual({
      built: "win-x64-Webette-Setup.zip",
      published: "webette-v2026.10.0-windows-x64.zip",
    });
    expect(distributableFor("2026.10.0", "darwin", "arm64")).toEqual({
      built: "macos-arm64-Webette.dmg",
      published: "webette-v2026.10.0-macos-arm64.dmg",
    });
  });

  test("refuses a system without a desktop build", () => {
    expect(() => distributableFor("2026.10.0", "freebsd", "x64")).toThrow(/no desktop build/);
  });

  test("Nightly installers have permanent links separate from version tags", () => {
    expect(distributableFor("2026.10.0", "linux", "x64", true)).toEqual({
      built: "linux-x64-WebetteNightly-Setup.tar.gz",
      published: "webette-nightly-linux-x64.tar.gz",
    });
    expect(distributableFor("2026.11.0", "win32", "x64", true).published).toBe("webette-nightly-windows-x64.zip");
    expect(distributableFor("2026.12.0", "darwin", "arm64", true).published).toBe("webette-nightly-macos-arm64.dmg");
    expect(nightlyFiles("win32", "x64").manifest).toBe("stable-win-x64-update.json");
    expect(nightlyFiles("darwin", "arm64").bundle).toBe("stable-macos-arm64-WebetteNightly.app.tar.zst");
  });

  test("refuses a version that is not a webette version", () => {
    expect(() => distributableFor("0.1.0", "linux", "x64")).toThrow(/not a webette version/);
  });
});
