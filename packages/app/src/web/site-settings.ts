/** Edit one section at a time. Leave the site configuration in the author’s hands. */
import type { SettingsEdit, SettingsSnapshot } from "webette";
import type { WebetteApi } from "./api";
import { t } from "./i18n";
import { popupActions, showMenu, showPopup } from "./popup";
import { playClick, playError } from "./sounds";

const fields = {
  site: ["title", "author", "lang", "url", "publicModel"],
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

export async function openSiteSettings(api: WebetteApi, rootDir: string, parent: () => void, edit?: SettingsEdit) {
  const result = await api.settings(rootDir, edit);
  if (!result.ok) return showPopup(t(`api.${result.code}`), [{ label: t("common.back"), onClick: parent }]);
  menu(api, rootDir, result.data, parent, edit ? t("edit.restored") : undefined);
}

function menu(api: WebetteApi, root: string, settings: SettingsSnapshot, parent: () => void, status?: string, focus?: Group) {
  const { values, overrides, layouts, revision } = settings;
  const actions = (Object.keys(fields) as Group[]).map(group => ({
    label: t(`edit.${group}`), detail: t(`groups.${group}`), onClick: () => showGroup(group),
  }));
  const footer = settings.canUndo ? [{
    label: t("edit.undo"), onClick: () => openSiteSettings(api, root, parent, { revision, undo: true }),
  }] : [];
  showMenu(t("settings.site"), actions, { back: parent, footer, status, focus: focus && t(`edit.${focus}`) });

  function showGroup(group: Group) {
    const back = { label: t("common.back"), onClick: () => menu(api, root, settings, parent, undefined, group) };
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
      if (field === "publicModel") {
        const hint = document.createElement("small");
        hint.id = "public-model-hint";
        hint.textContent = t("edit.publicModelHint");
        input.setAttribute("aria-describedby", hint.id);
        form.append(hint);
      }
    }
    const error = document.createElement("p");
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(error);
    showPopup(t(`edit.${group}`), [back], form, back.onClick);

    function submit(key: "save" | "reset") {
      const button = document.createElement("button");
      button.type = "submit";
      button.className = key;
      button.setAttribute("form", form.id);
      button.value = key;
      button.formNoValidate = key === "reset";
      button.textContent = t(`edit.${key}`);
      popupActions.append(button);
    }
    submit("save");
    if (overrides[group]) submit("reset");

    const buttons = [...popupActions.querySelectorAll("button")];
    const save = popupActions.querySelector<HTMLButtonElement>(".save")!;
    function saving(busy: boolean) {
      // The form and the group list both have Back. Keep the old list out of reach until the write finishes.
      if (busy) form.setAttribute("aria-busy", "true");
      else form.removeAttribute("aria-busy");
      for (const control of [...buttons, ...controls.values()]) control.disabled = busy;
      save.textContent = t(busy ? "edit.saving" : "edit.save");
    }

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
      saving(true);
      try {
        const saved = await api.settings(root, { revision, changes: { [group]: changes } });
        if (!form.isConnected) return;
        if (saved.ok) return menu(api, root, saved.data, parent, t("edit.saved"), group);
        error.textContent = t(`api.${saved.code}`);
      } catch {
        error.textContent = t("action.failed");
      } finally {
        saving(false);
      }
      playError();
      error.hidden = false;
      save.focus({ preventScroll: true });
      error.scrollIntoView({ block: "nearest" });
    });
  }
}
