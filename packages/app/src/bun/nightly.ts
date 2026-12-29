/** Only the installed Nightly may prepare an update, and only on request. */
import type { Updater } from "electrobun/main";
import { NIGHTLY, nightlyNumber, type UpdateAction, type UpdateResult } from "../shared/nightly";

type NativeUpdater = Pick<typeof Updater,
  "getLocalInfo" | "checkForUpdate" | "downloadUpdate" | "updateInfo" | "applyUpdate">;

export async function nightlyUpdates(updater: NativeUpdater, previewRunning: () => Promise<boolean>) {
  const local = await updater.getLocalInfo();
  const number = nightlyNumber(local.version);
  if (!number || local.identifier !== NIGHTLY.identifier || local.baseUrl !== NIGHTLY.baseUrl ||
      local.channel !== "stable" || local.updateAuthority !== "direct") return;

  let offer: { number: number; hash: string } | undefined;
  let working = false;

  async function run(action: UpdateAction): Promise<UpdateResult> {
    if (working) return { status: "busy" };
    working = true;
    try {
      if (action === "check") {
        offer = undefined;
        const info = await updater.checkForUpdate();
        if (info.error) return { status: "failed" };
        if (!info.updateAvailable) return { status: "current" };
        const next = nightlyNumber(info.version);
        if (!next || !info.hash) return { status: "failed" };
        // A stale release mirror must never roll back an installation.
        if (next <= number!) return { status: "current" };
        offer = { number: next, hash: info.hash };
        return { status: info.updateReady ? "ready" : "available", number: next };
      }

      if (!offer || updater.updateInfo().hash !== offer.hash) return { status: "failed" };
      if (action === "download") await updater.downloadUpdate();
      const info = updater.updateInfo();
      if (info.error || !info.updateReady || info.hash !== offer.hash ||
          nightlyNumber(info.version) !== offer.number) return { status: "failed" };
      if (action === "download") return { status: "ready", number: offer.number };
      if (action !== "restart") return { status: "failed" };
      if (await previewRunning()) return { status: "busy" };
      await updater.applyUpdate();
      if (updater.updateInfo().error) return { status: "failed" };
      return { status: "restarting" };
    } catch (error) {
      console.error("Nightly update failed", error);
      return { status: "failed" };
    } finally {
      working = false;
    }
  }

  return { number, run };
}
