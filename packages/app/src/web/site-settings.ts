/** A settings page at a time, inside the console screen. */
import type { SettingsEdit, SettingsSnapshot } from "webette";
import type { WebetteApi } from "./api";
import { t } from "./i18n";
import { popupActions, showPopup, type PopupAction } from "./popup";
import { playClick, playError } from "./sounds";

const fields = {
  site: ["title", "author", "lang", "url"],
  templates: ["layout", "index"],
  build: ["generateIndex", "prettyPrint", "protectAssets", "writeHtaccess", "writeNginxSample"],
  serve: ["port", "includeDrafts"],
  markdown: ["treatTxtAsMarkdown", "headingShift"],
  images: ["format", "quality", "reencodeDefault"],
} as const;

type Group = keyof typeof fields;
type Field = (typeof fields)[Group][number];
type Value = string | boolean | number;

function control(key: Field, current: Value, layouts: string[]) {
  const options = key === "format" ? ["webp", "png", "jpeg", "avif"]
    : key === "layout" || key === "index" ? layouts : undefined;
  if (options) {
    const select = document.createElement("select");
    for (const name of new Set([String(current), ...options])) {
      const option = new Option(name.replace(/^layout\//, ""), name);
      option.disabled = !options.includes(name);
      select.add(option);
    }
    select.value = String(current);
    return select;
  }

  const input = document.createElement("input");
  if (typeof current === "boolean") {
    input.type = "checkbox";
    input.checked = current;
  } else if (typeof current === "number") {
    input.type = "number";
    input.min = key === "port" ? "0" : key === "quality" ? "1" : "-5";
    input.max = key === "port" ? "65535" : key === "quality" ? "100" : "5";
    input.value = String(current);
    input.required = true;
  } else {
    input.type = key === "url" ? "url" : "text";
    input.required = key === "title" || key === "lang";
    input.maxLength = key === "url" ? 2048 : 512;
    if (key === "lang") input.pattern = "[a-zA-Z]{2,8}(-[a-zA-Z0-9]{1,8})*";
    if (key === "url") input.pattern = "https?://.+";
    if (key === "title") input.pattern = ".*\\S.*";
    input.value = current;
  }
  return input;
}

export async function openSiteSettings(api: WebetteApi, rootDir: string, edit?: SettingsEdit) {
  const result = await api.settings(rootDir, edit);
  if (!result.ok) return showPopup(t(`api.${result.code}`));
  menu(api, rootDir, result.data, edit ? t("edit.restored") : undefined);
}

function menu(api: WebetteApi, root: string, settings: SettingsSnapshot, title = t("settings.site")) {
  const { values, overrides, layouts, revision } = settings;
  const actions: PopupAction[] = (Object.keys(fields) as Group[]).map(group => ({
    label: t(`edit.${group}`), onClick: () => showGroup(group),
  }));
  if (settings.canUndo) actions.push({
    label: t("edit.undo"), onClick: () => openSiteSettings(api, root, { revision, undo: true }),
  });
  actions.push({ label: t("common.close") });
  showPopup(title, actions);

  function showGroup(group: Group) {
    const back = { label: t("common.back"), onClick: () => menu(api, root, settings) };
    if (group === "templates" && !layouts.length) return showPopup(t("edit.noLayouts"), [back]);

    const form = document.createElement("form");
    form.id = "site-settings";
    form.autocomplete = "off";
    const controls = new Map<Field, HTMLInputElement | HTMLSelectElement>();
    for (const field of fields[group]) {
      const label = document.createElement("label");
      const input = control(field, values[group]![field]!, layouts);
      input.name = field;
      controls.set(field, input);
      label.append(t(`edit.${field}`), input);
      form.append(label);
    }
    const error = document.createElement("p");
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(error);
    showPopup(t(`edit.${group}`), [back], form);

    function submit(key: "save" | "reset") {
      const button = document.createElement("button");
      button.type = "submit";
      button.setAttribute("form", form.id);
      button.value = key;
      button.formNoValidate = key === "reset";
      button.textContent = t(`edit.${key}`);
      popupActions.prepend(button);
    }
    if (overrides[group]) submit("reset");
    submit("save");

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (form.hasAttribute("aria-busy")) return;
      playClick();
      const reset = (event.submitter as HTMLButtonElement)?.value === "reset";
      const changes: Record<string, Value | null> = {};
      for (const [key, input] of controls) {
        const value = input instanceof HTMLSelectElement ? input.value
          : input.type === "checkbox" ? input.checked
          : input.type === "number" ? input.valueAsNumber : input.value.trim();
        if (reset) changes[key] = null;
        else if (value !== values[group]![key]) changes[key] = value;
      }
      if (!Object.keys(changes).length) return back.onClick();
      form.setAttribute("aria-busy", "true");
      try {
        const saved = await api.settings(root, { revision, changes: { [group]: changes } });
        if (!form.isConnected) return;
        if (saved.ok) return menu(api, root, saved.data, t("edit.saved"));
        error.textContent = t(`api.${saved.code}`);
      } catch {
        error.textContent = t("action.failed");
      } finally {
        form.removeAttribute("aria-busy");
      }
      playError();
      error.hidden = false;
      error.scrollIntoView({ block: "nearest" });
    });
  }
}
