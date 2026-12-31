/** Inspect the label, insert the cartridge and choose where to make a site. */
import { host } from "./host";
import { t } from "./i18n";
import { popupActions, resultPanel, showPopup } from "./popup";
import { ensureAudioReady, playCartridge, playCartridgeReady, playClick, playError } from "./sounds";

function line(tag: string, text: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

/** The shell travels 80 of its 304 units. Pressing it all the way home
 * releases the catches under the pointer, without waiting for pointerup. */
function enableInsertion(button: HTMLButtonElement, insert: () => void) {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const slot = button.parentElement!;
  let start: number | undefined;
  let travel = 0;
  let dragged = false;

  function release(depth?: number) {
    start = undefined;
    button.classList.remove("pressing");
    button.style.removeProperty("--press");
    if (depth === undefined) return;
    if (motion.matches) {
      const start = Math.min(0.85, depth);
      slot.style.setProperty("--from", start * 80 / 304 * 100 + "%");
      slot.style.setProperty("--slide", Math.round(260 - start * 150) + "ms");
    }
    insert();
  }

  button.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || slot.classList.contains("loaded")) return;
    button.setPointerCapture(event.pointerId);
    start = event.clientY;
    travel = button.getBoundingClientRect().height * 80 / 304;
    dragged = false;
    button.classList.add("pressing");
  };
  button.onpointermove = event => {
    if (start === undefined || !event.isPrimary) return;
    const distance = event.clientY - start;
    if (Math.abs(distance) > 6) dragged = true;
    if (distance >= travel) return release(1);
    if (motion.matches) button.style.setProperty("--press", Math.max(0, distance) + "px");
  };
  button.onpointerup = button.onlostpointercapture = button.onpointercancel = event => {
    if (start === undefined || !event.isPrimary) return;
    const depth = (event.clientY - start) / travel;
    if (event.type === "pointerup" && depth >= 0.5) {
      dragged = true;
      release(depth);
    } else release();
  };
  button.onclick = event => {
    if (event.detail === 0 || !dragged) insert();
  };
}

/** Give the two cues room even if the last frame of the slide runs late. */
async function seatCartridge(slot: HTMLElement, ready: () => void) {
  void ensureAudioReady();
  slot.classList.add("loaded", "reading");
  const inserted = () => slot.isConnected && slot.classList.contains("loaded");
  const slide = slot.querySelector(".cartridge")!.getAnimations().find(
    a => a instanceof CSSAnimation && a.animationName === "insert-case"
  );
  await slide?.finished.catch(() => {});
  if (!inserted()) return;
  playCartridge("insert");
  await new Promise(resolve => setTimeout(resolve, 250));
  if (!inserted()) return;
  slot.classList.remove("reading");
  playCartridgeReady();
  ready();
}

export async function insertStarter(mount: (dir: string) => Promise<void>, menu: () => void): Promise<void> {
  const result = await host.insertStarter({});
  if (!result) return menu();
  if (!result.ok) {
    playError();
    const detail = "file" in result
      ? resultPanel("read", result.file, t(result.reason === "missingFile" ? "starter.fixMissing" : "starter.fixEmpty"))
      : undefined;
    return showPopup(t(`starter.${result.reason}`), [
      { label: t("common.retry"), onClick: () => insertStarter(mount, menu) },
      { label: t("common.back"), onClick: menu },
    ], detail);
  }

  const starter = result.data;
  let trusted = false;
  const panel = document.createElement("div");
  panel.className = "starter";
  const slot = document.createElement("div");
  slot.className = "cartridge-slot";
  const cartridge = document.createElement("button");
  cartridge.type = "button";
  cartridge.className = "cartridge";
  cartridge.setAttribute("aria-label", t("starter.loadName", { name: starter.name }));
  const sticker = document.createElement("span");
  sticker.className = "sticker";
  const image = new Image();
  image.src = starter.picture;
  image.alt = "";
  image.draggable = false;
  sticker.append(image, line("strong", starter.name));
  cartridge.append(sticker);
  const front = document.createElement("span");
  front.className = "socket-front";
  slot.append(cartridge, front);
  const details = document.createElement("div");
  details.className = "starter-details";
  const description = line("p", starter.description);
  description.lang = starter.lang;
  const credits = line("small", `${starter.author} · ${starter.license}`);
  const hint = line("p", t("starter.slide"));
  hint.className = "starter-hint";
  details.append(description, credits, hint, line("small", t("starter.trust")));
  panel.append(slot, details);

  const eject = {
    label: t("starter.eject"),
    quiet: true,
    onClick: async () => {
      if (slot.classList.contains("loaded")) playCartridge("eject");
      else playClick();
      slot.classList.remove("loaded", "reading");
      await Promise.all([host.ejectStarter(), ...cartridge.getAnimations().map(a => a.finished.catch(() => {}))]);
      menu();
    },
  };

  function review() {
    if (!starter.plugins) return chooseName(starter.id);
    const list = document.createElement("ul");
    list.className = "starter-plugins";
    for (const id of starter.plugins) list.append(line("li", id));
    const warning = line("p", t("starter.warning"));
    warning.id = "starter-warning";
    details.replaceChildren(line("strong", t("starter.plugins")), list, warning);
    // Keep Eject first so holding Enter during insertion cannot grant trust.
    showPopup(t("starter.review"), [eject, {
      label: t("starter.accept"),
      onClick: () => {
        trusted = true;
        chooseName(starter.id);
      },
    }], panel);
    popupActions.lastElementChild!.setAttribute("aria-describedby", warning.id);
  }

  function chooseName(value: string, error?: string) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 96;
    input.autocomplete = "off";
    input.value = value;
    label.append(t("starter.folder"), input);
    details.replaceChildren(label);
    if (error) {
      const alert = line("p", error);
      alert.setAttribute("role", "alert");
      alert.id = "starter-error";
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", alert.id);
      details.append(alert);
      input.addEventListener("input", () => {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
        alert.remove();
      }, { once: true });
    }
    details.append(line("p", t("starter.location")));
    if (starter.hasGuide) details.append(line("small", t("guide.hint")));
    showPopup(t("starter.ready"), [
      {
        label: t("starter.choose"),
        onClick: async () => {
          const name = input.value.trim();
          if (!name) return chooseName(name, t("starter.name"));
          const created = await host.createFromStarter({ name, token: starter.token, trusted });
          if (!created) return chooseName(name);
          if (created.ok) return mount(created.data);
          playError();
          if (created.reason === "changed" || created.reason === "untrusted") return showPopup(t(`starter.${created.reason}`), [eject]);
          chooseName(name, t(`starter.${created.reason}`));
        },
      },
      eject,
    ], panel);
    input.select();
    input.scrollIntoView({ block: "nearest" });
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.isComposing) popupActions.querySelector("button")?.click();
    });
  }

  showPopup(t("starter.create"), [
    {
      label: t("starter.load"),
      quiet: true,
      onClick: () => {
        cartridge.disabled = true;
        cartridge.removeAttribute("aria-label");
        showPopup(t("starter.loading"), [eject], panel);
        void seatCartridge(slot, review);
      },
    },
    eject,
  ], panel);
  const load = popupActions.querySelector("button")!;
  enableInsertion(cartridge, () => load.click());
}
