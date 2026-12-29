/** Nightly only installs the update the person just downloaded. */
import { expect, test } from "bun:test";
import { NIGHTLY } from "../shared/nightly";
import { nightlyUpdates } from "./nightly";

function fixture() {
  const local = {
    ...NIGHTLY, channel: "stable", updateAuthority: "direct" as const,
    version: "2026.10.0-nightly.7", hash: "installed",
  };
  const remote = {
    version: "2026.10.0-nightly.8", hash: "new", error: "",
    updateAvailable: true, updateReady: false,
  };
  const calls: string[] = [];
  const updater = {
    getLocalInfo: async () => local,
    checkForUpdate: async () => { calls.push("check"); return { ...remote }; },
    updateInfo: () => ({ ...remote }),
    downloadUpdate: async () => { calls.push("download"); remote.updateReady = true; },
    applyUpdate: async () => { calls.push("restart"); },
  };
  return { local, remote, calls, updater };
}

test("Nightly stays offline until asked and waits for a separate restart", async () => {
  const { calls, updater } = fixture();
  let serving = true;
  const updates = (await nightlyUpdates(updater, async () => serving))!;
  expect(updates.number).toBe(7);
  expect(await updates.run("download")).toEqual({ status: "failed" });
  expect(calls).toEqual([]);
  expect(await updates.run("check")).toEqual({ status: "available", number: 8 });
  expect(await updates.run("restart")).toEqual({ status: "failed" });
  expect(await updates.run("download")).toEqual({ status: "ready", number: 8 });
  expect(await updates.run("restart")).toEqual({ status: "busy" });
  expect(calls).toEqual(["check", "download"]);
  serving = false;
  expect(await updates.run("restart")).toEqual({ status: "restarting" });
  expect(calls).toEqual(["check", "download", "restart"]);
});

test("stable installs and other update sources never enter Nightly", async () => {
  for (const change of [{ identifier: "org.webette.desktop" }, { version: "2026.10.0" },
    { baseUrl: "https://example.org" }, { channel: "dev" }, { updateAuthority: "none" }]) {
    const { local, updater, calls } = fixture();
    Object.assign(local, change);
    expect(await nightlyUpdates(updater, async () => false)).toBeUndefined();
    expect(calls).toEqual([]);
  }
});

test("an older mirror, the same build and a broken update cannot replace the app", async () => {
  const { updater, remote, calls } = fixture();
  const updates = (await nightlyUpdates(updater, async () => false))!;
  for (const suffix of ["6", "7", "08", "9.other", "0"]) {
    remote.version = `2026.10.0-nightly.${suffix}`;
    expect(["current", "failed"]).toContain((await updates.run("check")).status);
    expect((await updates.run("download")).status).toBe("failed");
  }
  remote.version = "2026.10.0-nightly.10";
  expect(await updates.run("check")).toEqual({ status: "available", number: 10 });
  remote.error = "Checksum mismatch";
  expect((await updates.run("download")).status).toBe("failed");
  expect((await updates.run("restart")).status).toBe("failed");
  remote.error = "";
  remote.hash = "replaced";
  expect((await updates.run("restart")).status).toBe("failed");
  expect(calls).not.toContain("restart");
});

test("a failed check clears the last offer, and a duplicate request cannot race it", async () => {
  const { updater, remote } = fixture();
  const updates = (await nightlyUpdates(updater, async () => false))!;
  const checking = updates.run("check");
  expect((await updates.run("download")).status).toBe("busy");
  expect((await checking).status).toBe("available");
  remote.error = "Offline";
  expect((await updates.run("check")).status).toBe("failed");
  expect((await updates.run("download")).status).toBe("failed");
  remote.error = "";
  remote.updateAvailable = false;
  expect((await updates.run("check")).status).toBe("current");
});
