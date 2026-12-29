/** Keep every console menu inside the LCD and give focus back when it closes. */
import { t } from "./i18n";
import { playClick, playError } from "./sounds";

export interface PopupAction {
  label: string;
  onClick?: () => void | Promise<void>;
}

const popup = document.querySelector<HTMLElement>("#screen-popup")!;
const title = popup.querySelector<HTMLElement>(".popup-message")!;
const content = popup.querySelector<HTMLElement>(".popup-content")!;
export const popupActions = popup.querySelector<HTMLElement>(".popup-actions")!;
let dismiss: (() => void) | undefined;
let previousFocus: HTMLElement | null = null;
const background = document.querySelectorAll<HTMLElement>(".console-side, #screen-infos");

export const isPopupOpen = () => !popup.hidden;

export function showPopup(message: string, actions?: PopupAction[], body?: HTMLElement, onDismiss?: () => void) {
  dismiss = onDismiss;
  if (popup.hidden && document.activeElement instanceof HTMLElement) previousFocus = document.activeElement;
  title.textContent = message;
  content.replaceChildren(...(body ? [body] : []));
  content.hidden = !body;
  popup.classList.toggle("has-content", !!body);
  popupActions.replaceChildren(
    ...(actions ?? [{ label: t("common.ok") }]).map(action => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action.label;
      button.addEventListener("click", async () => {
        playClick();
        hidePopup();
        try {
          await action.onClick?.();
        } catch (error) {
          playError();
          showPopup(error instanceof Error ? error.message : t("action.failed"));
        }
      });
      return button;
    })
  );
  for (const element of background) element.inert = true;
  popup.hidden = false;
  content.scrollTop = 0;
  if (body && content.scrollHeight > content.clientHeight + 1 && !content.querySelector("input, select, [tabindex='0']")) {
    content.tabIndex = 0;
    content.setAttribute("role", "region");
    content.setAttribute("aria-label", message);
  } else {
    content.removeAttribute("tabindex");
    content.removeAttribute("role");
    content.removeAttribute("aria-label");
  }
  popup.querySelector<HTMLElement>("input, select, [tabindex='0'], button")?.focus({ preventScroll: true });
  popup.querySelector<HTMLElement>(".popup-frame")!.scrollTop = 0;
}

export function hidePopup() {
  if (popup.hidden) return;
  popup.hidden = true;
  dismiss = undefined;
  for (const element of background) element.inert = false;
  content.replaceChildren();
  previousFocus?.focus({ preventScroll: true });
  previousFocus = null;
}

document.addEventListener("keydown", event => {
  if (popup.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    dismiss?.();
    hidePopup();
  }
  if (event.key !== "Tab") return;
  const items = [...popup.querySelectorAll<HTMLElement>(
    "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex='0'], a[href]"
  )].filter(element => element.getClientRects().length);
  const first = items.at(0);
  const last = items.at(-1);
  if (!popup.contains(document.activeElement) ||
      document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first)?.focus();
  }
});
