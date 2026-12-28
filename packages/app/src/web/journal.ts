/** A short, local view of the engine journal. Technical detail stays inside this menu. */
import { t as engineMessage } from "webette/messages";
import { getLocale, t } from "./i18n";

export type Reaction = "first" | "new" | "removed" | "failure" | "warning" | "large";

interface Entry {
  messageKey: string;
  level?: string;
  timestamp?: string;
  params?: Record<string, unknown>;
  raw?: string;
}

export function reactionFor(entry: Entry, warnings = false): Reaction | null {
  if (["build.failed", "serve.rebuildError", "serve.startFailed"].includes(entry.messageKey)) return "failure";
  if (entry.messageKey !== "build.success") return null;
  const details = entry.params;
  if (details?.first === true) return "first";
  if (Number(details?.added) > 0) return "new";
  if (Number(details?.removed) > 0) return "removed";
  if (warnings) return "warning";
  if (Number(details?.entries) >= 100) return "large";
  return null;
}

function describe(entry: Entry) {
  if (!entry.messageKey) return String(entry.raw ?? "");
  const params = entry.params ?? {};
  if (entry.messageKey === "build.success") return t("logs.pages", { count: Number(params.pages) });
  if (entry.messageKey === "build.exportModel.success") return t("logs.model");
  if (entry.messageKey === "build.sitemap") return t("logs.sitemap");
  if (entry.messageKey === "serve.rebuildSuccess") return t("logs.refreshed");
  const message = engineMessage(getLocale(), entry.messageKey, params);
  return message === entry.messageKey && entry.params
    ? message + " " + Object.values(entry.params).map(String).join(" · ")
    : message;
}

export function journal(onReaction: (reaction: Reaction) => void) {
  const entries: Entry[] = [];
  let source: EventSource | undefined;
  let warnings = false;
  let online = false;
  let list: HTMLElement | null = null;
  let status: HTMLElement | null = null;

  function line(entry: Entry) {
    const row = document.createElement("li");
    const level = entry.level === "warn" ? "!" : entry.level === "error" ? "×" : "·";
    row.className = "log-" + entry.level;
    const time = entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString(getLocale(), { hour12: false }) : "";
    row.textContent = `${level} ${time} ${describe(entry)}`;
    return row;
  }

  function refresh() {
    if (!list?.isConnected || !status) return;
    status.textContent = !online ? t("logs.retry") : !entries.length ? t("logs.empty") : "";
    status.hidden = !status.textContent;
  }

  function clear() {
    entries.length = 0;
    warnings = false;
    list?.replaceChildren();
    refresh();
  }

  function append(entry: Entry) {
    if (!entry || typeof entry !== "object") return;
    if (entry.level === "warn") warnings = true;
    const reaction = reactionFor(entry, warnings);
    if (reaction) onReaction(reaction);
    if (reaction || entry.messageKey === "build.success") warnings = false;

    entries.push(entry);
    if (entries.length > 200) entries.shift();
    if (!list?.isConnected) return;
    const following = list.scrollHeight - list.scrollTop - list.clientHeight < 12;
    list.append(line(entry));
    if (list.childElementCount > entries.length) list.firstElementChild?.remove();
    refresh();
    if (following) list.scrollTop = list.scrollHeight;
  }

  function connect(url: string) {
    if (!("EventSource" in window)) return;
    source?.close();
    source = new EventSource(url);
    source.onopen = () => { online = true; refresh(); };
    source.onerror = () => { online = false; refresh(); };
    source.addEventListener("reset", clear);
    source.addEventListener("unavailable", () => { online = false; refresh(); });
    source.addEventListener("log", event => append(JSON.parse(event.data)));
  }

  function open() {
    const content = document.createElement("div");
    content.className = "journal";
    status = document.createElement("p");
    status.setAttribute("role", "status");
    list = document.createElement("ol");
    list.setAttribute("role", "log");
    list.setAttribute("aria-label", t("settings.logs"));
    list.tabIndex = 0;
    list.append(...entries.map(line));
    content.append(status, list);
    requestAnimationFrame(() => {
      refresh();
      if (list) list.scrollTop = list.scrollHeight;
    });
    return content;
  }

  return { connect, open, clear, close: () => source?.close() };
}
