/** The Host menu lives on the LCD. Only the last, separate confirmation can switch versions. */
import type { ReviewRequest } from "../bun/publication";
import { host } from "./host";
import { t } from "./i18n";
import { popupActions, showPopup, type PopupAction } from "./popup";
import { playError, playSuccess } from "./sounds";

function info(text: string) {
  const panel = document.createElement("p");
  panel.className = "text-panel";
  panel.textContent = text;
  return panel;
}

export function openHosting(
  root: string, desktop: boolean, work: <T>(action: () => Promise<T>) => Promise<T>,
  openFolder: (folder: string) => void,
) {
  const close = { label: t("common.close") };
  const back = { label: t("common.back"), onClick: menu };

  function menu() {
    const actions: PopupAction[] = [{ label: t("host.copy"), onClick: copy }];
    if (desktop) actions.push(
      { label: t("host.remote"), onClick: () => destination("publish") },
      { label: t("host.previousMenu"), onClick: () => destination("restore") },
    );
    showPopup(t("label.host"), [...actions, close], info(t("host.intro")));
  }

  async function copy() {
    const result = await work(() => host.prepareCopy({ root }));
    if (!result) return menu();
    if (!result.ok) {
      playError();
      return showPopup(t("host.copyFailed"), [back, close]);
    }
    playSuccess();
    showPopup(t("host.ready"), [
      { label: t("folder.open"), onClick: () => openFolder(result.path) },
      { label: t("common.ok") },
    ], info(result.path));
  }

  function destination(action: ReviewRequest["action"], alias = "", domain = "") {
    const form = document.createElement("div");
    form.className = "hosting";
    function field(name: string, title: string, value: string, hint: string, maxLength: number) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.name = name;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.maxLength = maxLength;
      input.placeholder = hint;
      input.value = value;
      label.append(title, input);
      form.append(label);
      return input;
    }
    const server = field("alias", t("host.alias"), alias, "webette", 63);
    const site = field("domain", t("host.domain"), domain, "example.org", 253);
    form.append(info(t("host.setup")));
    showPopup(t(action === "publish" ? "host.remote" : "host.previousMenu"), [
      { label: t("host.review"), onClick: () => review({
        action, root, alias: server.value.trim(), domain: site.value.trim().toLowerCase(),
      }) },
      back,
    ], form);
    form.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing) return;
      event.preventDefault();
      if (event.target === server) site.focus();
      else popupActions.querySelector("button")?.click();
    });
  }

  async function review(request: ReviewRequest) {
    const result = await work(() => host.reviewPublication(request));
    const { action, alias, domain } = request;
    if (!result.ok) {
      if (result.reason !== "unchanged") playError();
      const retry = { label: t("common.back"), onClick: () => destination(action, alias, domain) };
      return showPopup(t(`host.${result.reason}`), [retry, close]);
    }
    const { token, added, changed, removed, examples } = result.data;
    const discard = () => { void host.cancelPublication({ token }).catch(() => {}); };
    const confirm = async () => {
      const done = await work(() => host.confirmPublication({ token }));
      if (!done.ok) {
        playError();
        return showPopup(t(`host.${done.reason}`), [back, close]);
      }
      playSuccess();
      const title = t(action === "publish" ? "host.published" : "host.restored", { domain });
      showPopup(title, [close], done.data.unlocked ? undefined : info(t("host.lock")));
    };
    const summary = [
      t("host.target", { domain, alias }),
      t("host.summary", { added, changed, removed }), ...examples,
    ].join("\n");
    showPopup(t(action === "publish" ? "host.check" : "host.checkRestore"), [
      { label: t("common.cancel"), onClick: discard },
      { label: t(action === "publish" ? "host.publish" : "host.restore"), onClick: confirm },
    ], info(summary), discard);
  }
  menu();
}
