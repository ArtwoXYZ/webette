/** Only the installed Nightly may prepare an update, and only on request. */
import type { Updater } from "electrobun/main";
import { NIGHTLY, parseNightly, type UpdateAction, type UpdateResult } from "../shared/nightly";

type NativeUpdater = Pick<typeof Updater,
  "getLocalInfo" | "checkForUpdate" | "downloadUpdate" | "updateInfo" | "applyUpdate">;

export async function nightlyUpdates(updater: NativeUpdater, previewRunning: () => Promise<boolean>) {
  const local = await updater.getLocalInfo();
  const current = parseNightly(local.version);
  if (!current || local.identifier !== NIGHTLY.identifier || local.baseUrl !== NIGHTLY.baseUrl ||
      local.channel !== "stable" || local.updateAuthority !== "direct") return;

  const { date, sequence, label } = current;
  let offer: { edition: string; hash: string } | undefined;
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
        const next = parseNightly(info.version);
        if (!next || !info.hash) return { status: "failed" };
        // A stale release mirror must never roll back an installation.
        if (next.date < date || (next.date === date && next.sequence <= sequence)) return { status: "current" };
        offer = { edition: next.label, hash: info.hash };
        return { status: info.updateReady ? "ready" : "available", edition: next.label };
      }

      if (!offer || updater.updateInfo().hash !== offer.hash) return { status: "failed" };
      if (action === "download") await updater.downloadUpdate();
      const info = updater.updateInfo();
      if (info.error || !info.updateReady || info.hash !== offer.hash ||
          parseNightly(info.version)?.label !== offer.edition) return { status: "failed" };
      if (action === "download") return { status: "ready", edition: offer.edition };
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

  return { edition: label, run };
}
