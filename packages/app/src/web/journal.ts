/** A short, local view of the engine journal. Technical detail stays inside this menu. */
import { t as engineMessage } from "webette/messages";
import type { SiteProblem } from "webette";
import { buildTime, getLocale, t } from "./i18n";

export type Reaction = "first" | "new" | "removed" | "failure" | "warning" | "large";

interface Entry {
  messageKey: string;
  level?: string;
  timestamp?: string;
  params?: Record<string, unknown>;
  raw?: string;
}

export function reactionFor(entry: Entry, warnings = false): Reaction | null {
  if (["build.failed", "build.afterFailed", "serve.rebuildError", "serve.startFailed"].includes(entry.messageKey)) return "failure";
  if (entry.messageKey !== "build.success" && entry.messageKey !== "serve.rendered") return null;
  const details = entry.params;
  if (details?.first === true) return "first";
  if (Number(details?.added) > 0) return "new";
  if (Number(details?.removed) > 0) return "removed";
  if (warnings) return "warning";
  if (Number(details?.entries) >= 100) return "large";
  return null;
}

export function explain(problem: SiteProblem) {
  switch (problem.kind) {
    case "missingTemplates": return {
      title: t("problem.missingTemplates", { path: problem.path }), hint: t("problem.chooseFolder"),
    };
    case "duplicateRoute": return {
      title: t("problem.duplicateRoute", { route: problem.route }),
      hint: t("problem.chooseRoute", { source: problem.source }),
    };
    case "afterBuild": return {
      title: t("problem.afterBuild", { plugin: problem.pluginId }), hint: t("problem.checkPlugin"),
    };
    case "busyPort": return {
      title: t("problem.busyPort", { port: problem.port }), hint: t("problem.temporaryPort"),
    };
    case "template": return {
      title: t("problem.template"),
      hint: problem.line
        ? t("logs.templateLine", { file: problem.template, line: problem.line })
        : t("logs.template", { file: problem.template }),
    };
  }
}

export function describe(entry: Entry) {
  if (!entry.messageKey) return String(entry.raw ?? "");
  const params = entry.params ?? {};
  if (entry.level === "error" && typeof params.template === "string") {
    return explain({ kind: "template", template: params.template,
      line: typeof params.line === "number" ? params.line : undefined }).hint;
  }
  if (entry.messageKey === "serve.portInUse" && typeof params.port === "number") {
    return `${t("problem.busyPort", { port: params.port })}. ${t("problem.changePort")}`;
  }
  if (entry.messageKey === "serve.rendered" || entry.messageKey === "build.success") return t("logs.pages", { count: Number(params.pages) });
  if (entry.messageKey === "build.exportModel.success") return t("logs.model");
  if (entry.messageKey === "build.sitemap") return t("logs.sitemap");
  if (entry.messageKey === "serve.rebuildSuccess") return t("logs.refreshed");
  if (entry.messageKey === "serve.listening") return t("logs.preview", { url: String(params.url) });
  if (entry.messageKey === "serve.stopHint") return t("logs.stop");
  if (entry.messageKey === "serve.stopped") return t("logs.stopped");
  if (entry.messageKey === "serve.initialBuild" || entry.messageKey === "build.started") {
    return t("logs.preparing", { folder: String(params.rootDir).split(/[\\/]/).filter(Boolean).at(-1) ?? "" });
  }
  if (entry.messageKey === "serve.rebuildError") return t("logs.rebuild", { error: String(params.error) });
  if (entry.messageKey === "build.done") {
    const time = typeof params.durationMs === "number" ? buildTime(params.durationMs) : String(params.duration);
    return t("logs.done", { time });
  }
  if (entry.messageKey === "scan.summary") return t("logs.scanned", {
    collections: Number(params.collections), entries: Number(params.entries), blocks: Number(params.blocks),
  });
  if (entry.messageKey === "scan.blockIgnored") return t("logs.ignored", { name: String(params.block) });
  if (entry.messageKey === "build.draft.entrySkipped") return t("logs.draft", { name: String(params.path) });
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
  let filter: HTMLButtonElement | null = null;
  let alertsOnly = false;

  function alert(entry: Entry) {
    return entry.level === "warn" || entry.level === "error";
  }

  function line(entry: Entry) {
    const row = document.createElement("li");
    row.className = "log-" + entry.level;
    const time = document.createElement("time");
    if (entry.timestamp) {
      time.dateTime = entry.timestamp;
      time.textContent = new Date(entry.timestamp).toLocaleTimeString(getLocale(), { hour12: false });
    }
    const label = document.createElement("span");
    if (alert(entry)) {
      const prefix = document.createElement("strong");
      prefix.textContent = t(entry.level === "error" ? "logs.error" : "logs.warning") + " · ";
      label.append(prefix);
    }
    label.append(describe(entry));
    if (entry.params?.template && typeof entry.params.error === "string") {
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = t("logs.details");
      details.append(summary, entry.params.error);
      label.append(details);
    }
    row.append(time, label);
    return row;
  }

  function refresh() {
    if (!list?.isConnected || !status || !filter) return;
    const alerts = entries.filter(alert).length;
    status.textContent = !online ? t("logs.retry") : !entries.length ? t("logs.empty")
      : alertsOnly && !alerts ? t("logs.none") : "";
    status.hidden = !status.textContent;
    filter.hidden = !alertsOnly && !alerts;
    filter.textContent = alertsOnly ? t("logs.all") : t("logs.filter", { count: alerts });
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
    if (reaction || entry.messageKey === "build.success" || entry.messageKey === "serve.rendered") warnings = false;

    entries.push(entry);
    const dropped = entries.length > 200 ? entries.shift() : undefined;
    if (!list?.isConnected) return;
    const following = list.scrollHeight - list.scrollTop - list.clientHeight < 12;
    if (!alertsOnly || alert(entry)) list.append(line(entry));
    if (dropped && (!alertsOnly || alert(dropped))) list.firstElementChild?.remove();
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
    list.setAttribute("aria-live", "polite");
    list.setAttribute("aria-label", t("settings.logs"));
    list.tabIndex = 0;
    list.append(...entries.map(line));
    alertsOnly = false;
    filter = document.createElement("button");
    filter.type = "button";
    filter.hidden = true;
    filter.addEventListener("click", () => {
      alertsOnly = !alertsOnly;
      list!.replaceChildren(...entries.filter(entry => !alertsOnly || alert(entry)).map(line));
      list!.scrollTop = list!.scrollHeight;
      refresh();
    });
    content.append(status, list, filter);
    requestAnimationFrame(() => {
      refresh();
      if (list) list.scrollTop = list.scrollHeight;
    });
    return content;
  }

  return { connect, open, clear, close: () => source?.close() };
}
