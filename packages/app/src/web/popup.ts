/** Pause menus sit above the console. Keep the hardware inactive until the last page closes. */
import type { BuildReport } from "webette";
import { t } from "./i18n";
import { playClick, playError } from "./sounds";

export interface PopupAction {
  label: string;
  onClick?: () => void | Promise<void>;
  quiet?: boolean;
}

export interface MenuItem extends PopupAction {
  detail?: string;
  current?: boolean;
}

const popup = document.querySelector<HTMLElement>("#screen-popup")!;
const title = popup.querySelector<HTMLElement>(".popup-message")!;
const position = popup.querySelector<HTMLElement>(".popup-position")!;
const content = popup.querySelector<HTMLElement>(".popup-content")!;
export const popupActions = popup.querySelector<HTMLElement>(".popup-actions")!;
let dismiss: (() => void) | undefined;
let previousFocus: HTMLElement | null = null;
const background = document.querySelectorAll<HTMLElement>("#console-panel, #power");

export const isPopupOpen = () => !popup.hidden;

// Keep the same menu behind a native picker. A slow reply must not race a
// second click or return focus to the console between two pages.
async function follow(run: PopupAction["onClick"]) {
  const page = popupActions.firstElementChild;
  if (!page || popup.inert) return;
  if (!run) return hidePopup();
  try {
    const pending = run();
    if (pending) {
      if (page.isConnected) popup.inert = true;
      await pending;
    }
    if (page.isConnected) hidePopup();
  } catch (error) {
    playError();
    showPopup(error instanceof Error ? error.message : t("action.failed"));
  }
}

function command(action: PopupAction) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = action.label;
  button.addEventListener("click", () => {
    if (!action.quiet) playClick();
    void follow(action.onClick);
  });
  return button;
}

export function showPopup(message: string, actions?: PopupAction[], body?: HTMLElement, onDismiss?: () => void) {
  const controls = actions ?? [{ label: t("common.ok") }];
  const exit = controls.find(action => action.label === t("common.back")) ??
    controls.find(action => action.label === t("common.cancel")) ??
    controls.find(action => action.label === t("common.close")) ??
    controls.find(action => action.label === t("starter.eject")) ??
    controls.find(action => action.label === t("common.ok"));
  dismiss = onDismiss ?? exit?.onClick;
  if (popup.hidden && document.activeElement instanceof HTMLElement) previousFocus = document.activeElement;
  popup.inert = false;
  title.textContent = message;
  position.textContent = "";
  // A cartridge stays in its socket while the controls beside it change.
  if (body !== content.firstElementChild) content.replaceChildren(...(body ? [body] : []));
  content.hidden = !body;
  if (body?.matches(".text-panel, .output")) popup.setAttribute("aria-describedby", content.id);
  else popup.removeAttribute("aria-describedby");
  popup.classList.toggle("notice", !body || body.classList.contains("text-panel"));
  popupActions.replaceChildren(...controls.map(action => {
    const button = command(action);
    if (action === exit) {
      button.className = "return";
      button.setAttribute("aria-label", action.label);
      button.dataset.key = t("keys.escape");
      button.setAttribute("aria-keyshortcuts", "Escape");
    }
    return button;
  }));
  for (const element of background) element.inert = true;
  popup.hidden = false;
  content.scrollTop = 0;
  if (body && content.scrollHeight > content.clientHeight + 1 &&
      !content.querySelector("input:enabled, select:enabled, button:enabled, [tabindex='0']")) {
    content.tabIndex = 0;
    content.setAttribute("role", "region");
    content.setAttribute("aria-label", message);
  } else {
    content.removeAttribute("tabindex");
    content.removeAttribute("role");
    content.removeAttribute("aria-label");
  }
  popup.querySelector<HTMLElement>("input, select, [tabindex='0'], button:enabled")?.focus({ preventScroll: true });
  popup.querySelector<HTMLElement>(".popup-frame")!.scrollTop = 0;
}

/** One list, with a cursor that follows both the pointer and the arrow keys. */
export function showMenu(message: string, items: MenuItem[], options: {
  pose?: "read" | "work" | "magic";
  back?: () => void;
  footer?: PopupAction[];
  status?: string;
  focus?: string;
  paths?: boolean;
  below?: HTMLElement;
} = {}) {
  const page = document.createElement("div");
  page.className = "console-menu";
  if (options.pose) {
    const pose = document.createElement("div");
    pose.className = "menu-bebette " + options.pose;
    pose.setAttribute("aria-hidden", "true");
    page.append(pose);
  }
  const list = document.createElement("div");
  list.className = "menu-list";
  if (options.paths) list.classList.add("paths");
  const buttons = items.map((item, index) => {
    const button = command(item);
    if (item.current) button.setAttribute("aria-current", "true");
    if (item.detail) {
      const detail = document.createElement("span");
      detail.textContent = item.detail;
      button.append(detail);
    }
    button.addEventListener("focus", () => {
      position.textContent = String(index + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0");
    });
    button.addEventListener("pointermove", event => {
      if (event.pointerType === "mouse" && document.activeElement !== button) button.focus({ preventScroll: true });
    });
    button.addEventListener("keydown", event => {
      let next = index;
      if (event.key === "ArrowDown") next++;
      else if (event.key === "ArrowUp") next--;
      else if (event.key === "ArrowRight") {
        event.preventDefault();
        button.click();
        return;
      } else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = items.length - 1;
      else return;
      event.preventDefault();
      buttons[(next + items.length) % items.length]?.focus();
    });
    return button;
  });
  list.append(...buttons);
  if (options.below) list.append(options.below);
  page.append(list);
  const close = { label: t(options.back ? "common.back" : "common.close"), onClick: options.back };
  showPopup(message, [close, ...options.footer ?? []], page, options.back);
  if (options.status) {
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.textContent = options.status;
    popupActions.append(status);
  }
  if (!options.footer?.length && !options.status) {
    const hints = document.createElement("span");
    hints.className = "menu-hints";
    hints.setAttribute("aria-hidden", "true");
    for (const [key, name] of [["↑ ↓", t("keys.move")], ["↵", t("keys.select")]] as const) {
      const shortcut = document.createElement("kbd");
      shortcut.textContent = key;
      hints.append(shortcut, name);
    }
    popupActions.append(hints);
  }
  buttons[items.findIndex(item => options.focus ? item.label === options.focus : item.current)]?.focus();
}

export function resultPanel(pose: "work" | "read" | "magic", label: string, text: string) {
  const panel = document.createElement("div");
  panel.className = "output";
  const picture = document.createElement("div");
  picture.className = "menu-bebette " + pose;
  picture.setAttribute("aria-hidden", "true");
  const details = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = label;
  const caption = document.createElement("p");
  caption.textContent = text;
  details.append(heading, caption);
  panel.append(picture, details);
  return panel;
}

export function folderName(folder: string): string {
  const trimmed = folder.replace(/[\\/]+$/, "");
  return trimmed.split(/[\\/]/).pop() || folder;
}

export function showOutput(result: {
  title: string;
  name: string;
  path: string;
  report: BuildReport;
  hint: string;
  open: (path: string) => void;
  host?: () => void;
}) {
  const { pages, draftsSkipped } = result.report;
  const panel = resultPanel("work", result.name, result.hint);
  const counts = document.createElement("div");
  counts.className = "output-counts";
  counts.textContent = t(pages === 1 ? "output.page" : "output.pages", { count: pages });
  if (draftsSkipped) {
    const drafts = document.createElement("span");
    drafts.textContent = t(draftsSkipped === 1 ? "output.draft" : "output.drafts", { count: draftsSkipped });
    counts.append(" ", drafts);
  }
  const location = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = t("output.location");
  const path = document.createElement("code");
  path.textContent = result.path;
  location.append(summary, path);
  location.addEventListener("toggle", () => {
    if (location.open) location.scrollIntoView({ block: "nearest" });
  });
  panel.querySelector("strong")!.after(counts);
  panel.querySelector("p")!.after(location);
  showPopup(result.title, [
    { label: t("folder.open"), onClick: () => { hidePopup(); result.open(result.path); } },
    ...result.host ? [{ label: t("output.host"), onClick: result.host }] : [],
    { label: t("common.close") },
  ], panel);
}

export function hidePopup() {
  if (popup.hidden) return;
  popup.hidden = true;
  popup.inert = false;
  dismiss = undefined;
  for (const element of background) element.inert = false;
  content.replaceChildren();
  popupActions.replaceChildren();
  previousFocus?.focus({ preventScroll: true });
  previousFocus = null;
}

document.addEventListener("keydown", event => {
  if (popup.hidden || event.isComposing) return;
  if (event.key === "Escape" || (event.key === "ArrowLeft" && content.querySelector(".menu-list") && !(event.target instanceof HTMLInputElement))) {
    event.preventDefault();
    if (content.querySelector('[aria-busy="true"]')) return;
    void follow(dismiss);
    return;
  }
  if (event.key !== "Tab") return;
  const items = [...popup.querySelectorAll<HTMLElement>(
    "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, summary, [tabindex='0'], a[href]"
  )].filter(element => element.getClientRects().length);
  const first = items.at(0);
  const last = items.at(-1);
  if (!popup.contains(document.activeElement) ||
      document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
});
