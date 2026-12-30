/** Nightly downloads can finish while the person goes back to their site. */
import { NIGHTLY, type UpdateAction, type UpdateResult } from "../shared/nightly";
import { host } from "./host";
import { t } from "./i18n";
import { resultPanel, showPopup } from "./popup";
import { playSuccess } from "./sounds";

let pending: { action: UpdateAction; target: string; result: Promise<UpdateResult> } | undefined;
let ready: string | undefined;

export function showNightly(edition: string, serving: boolean, back: () => void) {
  const title = t("settings.updates");
  const exit = { label: t("common.back"), onClick: back };
  const check = { label: t("nightly.check"), onClick: () => request("check") };
  const release = {
    label: t("nightly.page"),
    onClick: async () => { await host.openExternal({ url: NIGHTLY.page }); },
  };

  function showReady(next: string) {
    const restart = { label: t("nightly.restart"), onClick: () => request("restart", next) };
    showPopup(title, serving ? [exit] : [exit, restart],
      resultPanel("magic", `Nightly ${next}`, t(serving ? "nightly.stop" : "nightly.ready")));
  }

  async function request(action: UpdateAction, target = edition) {
    const panel = resultPanel("work", `Nightly ${target}`, t(`nightly.wait.${action}`));
    if (action === "restart") panel.setAttribute("aria-busy", "true");
    showPopup(title, action === "restart" ? [] : [exit], panel);
    pending ??= {
      action, target,
      result: host.updateNightly({ action }).catch(() => ({ status: "failed" as const })),
    };
    const result = await pending.result;
    pending = undefined;
    if (result.status === "ready") ready = result.edition;
    if (!panel.isConnected) return;

    switch (result.status) {
      case "current":
        showPopup(title, [exit, release], resultPanel("magic", `Nightly ${edition}`, t("nightly.current")));
        break;
      case "available":
        showPopup(title, [exit, { label: t("nightly.download"), onClick: () => request("download", result.edition) }],
          resultPanel("read", `Nightly ${result.edition}`, t("nightly.available", { edition })));
        break;
      case "ready":
        playSuccess();
        showReady(result.edition);
        break;
      case "busy":
        showPopup(title, [exit], resultPanel("read", `Nightly ${edition}`, t("nightly.stop")));
        break;
      case "failed":
        ready = undefined;
        showPopup(title, [exit, release, check], resultPanel("read", `Nightly ${edition}`, t("nightly.failed")));
        break;
      case "restarting":
        break;
    }
  }

  if (ready) return showReady(ready);
  if (pending) return request(pending.action, pending.target);
  showPopup(title, [exit, check], resultPanel("read", `Nightly ${edition}`, t("nightly.hint")));
}
