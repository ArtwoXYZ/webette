/** Insert, inspect and eject a starter without replacing the mounted site. */
import { host } from "./host";
import { t } from "./i18n";
import { popupActions, showPopup } from "./popup";
import { playError } from "./sounds";

function line(tag: string, text: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export async function insertStarter(mount: (dir: string) => Promise<void>, menu: () => void): Promise<void> {
  const result = await host.insertStarter({});
  if (!result) return menu();
  if (!result.ok) {
    playError();
    return showPopup(t(`starter.${result.reason}`), [
      { label: t("common.retry"), onClick: () => insertStarter(mount, menu) },
      { label: t("common.back"), onClick: menu },
    ]);
  }
  const starter = result.data;
  const eject = {
    label: t("starter.eject"),
    onClick: async () => {
      await host.ejectStarter();
      menu();
    },
  };

  const dismiss = () => { void host.ejectStarter().catch(() => {}); };

  function inspect() {
    const panel = document.createElement("div");
    panel.className = "cartridge-slot";
    const label = document.createElement("div");
    label.className = "cartridge-label";
    const image = new Image();
    image.src = starter.picture;
    image.alt = "";
    const caption = document.createElement("div");
    caption.append(line("strong", starter.name), line("p", starter.description));
    label.append(image, caption, line("small", `${starter.author} · ${starter.license}`));
    panel.append(label);
    showPopup(t("starter.ready"), [
      { label: t("starter.create"), onClick: () => chooseName(starter.id) },
      eject,
    ], panel, dismiss);
  }

  function chooseName(value: string, error?: string) {
    const panel = document.createElement("div");
    panel.className = "starter-details";
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 96;
    input.autocomplete = "off";
    input.value = value;
    label.append(t("starter.folder"), input);
    if (error) {
      const alert = line("p", error);
      alert.setAttribute("role", "alert");
      panel.append(alert);
    }
    panel.append(label, line("p", t("starter.trust")));
    showPopup(t("starter.namePrompt"), [
      {
        label: t("starter.choose"),
        onClick: async () => {
          const name = input.value.trim();
          if (!name) return chooseName(name, t("starter.name"));
          const created = await host.createFromStarter({ name, token: starter.token });
          if (!created) return chooseName(name);
          if (created.ok) return mount(created.data);
          playError();
          if (created.reason === "changed") return showPopup(t("starter.changed"), [eject]);
          chooseName(name, t(`starter.${created.reason}`));
        },
      },
      { label: t("common.back"), onClick: inspect },
      eject,
    ], panel, inspect);
    input.select();
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing) popupActions.querySelector("button")?.click();
    });
  }
  inspect();
}
