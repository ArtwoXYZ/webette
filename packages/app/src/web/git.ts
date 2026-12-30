/** A single checkout can hold several sites. Only the chosen folder goes to Test. */
import { repositoryName, type GitProblem, type GitResult, type GitReview, type GitSite, type GitSource, type Repository } from "../shared/git";
import { host } from "./host";
import { t } from "./i18n";
import { folderName, popupActions, resultPanel, showMenu, showPopup, type MenuItem } from "./popup";
import { playError, playSuccess } from "./sounds";

type Options = {
  repository?: string;
  current?: string | null;
  browse?: Repository;
  mount: (folder: string) => Promise<void>;
  forget: () => void;
  back: () => void;
};

function fileList(names: string[]) {
  const files = document.createElement("ul");
  files.className = "git-files";
  for (const name of names) {
    const line = document.createElement("li");
    line.textContent = name;
    files.append(line);
  }
  return files;
}

export function openGit({ repository, current, browse, mount, forget, back }: Options) {
  const close = { label: t("common.close") };
  const cancel = { label: t("common.cancel"), onClick: async () => { await host.gitCancel(); } };

  function problem(reason: GitProblem, retry: () => void, repo?: Repository, files?: string[]) {
    if (reason === "cancelled") return retry();
    if (reason !== "current") playError();
    const label = repo ? folderName(repo.root) : "Git";
    const panel = resultPanel("read", label, t(`git.${reason}`));
    if (files?.length) {
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = t("git.edits", { count: files.length });
      details.append(summary, fileList(files));
      panel.querySelector("p")!.after(details);
    }
    showPopup(t(reason === "current" ? "git.upToDate" : reason === "dirty" ? "git.localChanges" : "git.stopped"), [
      { label: t("common.back"), onClick: retry },
      ...repo ? [reveal(repo)] : [],
    ], panel);
  }

  function reveal(repo: Repository) {
    return { label: t("folder.open"), onClick: async () => {
      if (!await host.openPath({ path: repo.root })) problem("local", back);
    } };
  }

  async function wait<T>(label: string, operation: () => Promise<GitResult<T>>, cancellable = true) {
    const panel = resultPanel("work", label, t(cancellable ? "git.wait" : "git.applying"));
    panel.setAttribute("role", "status");
    if (!cancellable) {
      panel.tabIndex = 0;
      panel.setAttribute("aria-busy", "true");
    }
    showPopup(t("git.title"), cancellable ? [cancel] : [], panel);
    const result: GitResult<T> = await operation().catch(() => ({ ok: false as const, reason: "local" as const }));
    return panel.isConnected ? result : null;
  }

  function source(values?: GitSource, error?: GitProblem, leave = back) {
    const form = document.createElement("div");
    form.className = "git-source";
    function field(name: keyof GitSource, placeholder: string, limit: number) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.name = name;
      input.autocomplete = "off";
      input.autocapitalize = "none";
      input.spellcheck = false;
      input.maxLength = limit;
      input.placeholder = placeholder;
      input.value = values?.[name] ?? "";
      label.append(t(`git.field.${name}`), input);
      form.append(label);
      return input;
    }
    const url = field("url", "https://…", 2048);
    const branch = field("branch", t("git.default"), 255);
    const name = field("name", "", 96);
    function suggestName() {
      name.placeholder = repositoryName(url.value) || t("git.folder");
    }
    suggestName();
    url.addEventListener("input", suggestName);
    const hint = document.createElement("p");
    hint.id = "git-hint";
    hint.textContent = t("git.trust");
    url.setAttribute("aria-describedby", hint.id);
    form.append(hint);
    const invalid = error === "branch" ? branch : error === "name" || error === "exists" ? name : url;
    if (error) {
      const message = document.createElement("p");
      message.id = "git-error";
      message.setAttribute("role", "alert");
      message.textContent = t(`git.${error}`);
      invalid.setAttribute("aria-describedby", message.id);
      if (["address", "branch", "name", "exists"].includes(error)) invalid.setAttribute("aria-invalid", "true");
      form.prepend(message);
      form.addEventListener("input", () => {
        message.remove();
        invalid.removeAttribute("aria-invalid");
        invalid.removeAttribute("aria-describedby");
        url.setAttribute("aria-describedby", hint.id);
      }, { once: true });
    }

    async function clone() {
      const input = { url: url.value.trim(), branch: branch.value.trim(), name: name.value.trim() };
      const target = { ...input, name: input.name || repositoryName(input.url) };
      const result = await wait(t("git.cloning"), () => host.gitClone(target));
      if (!result) return;
      if (!result.ok) {
        if (result.reason === "cancelled") return source(input, undefined, leave);
        playError();
        return source(input, result.reason, leave);
      }
      return choose(result.data, leave);
    }
    const local = async () => {
      const folder = await host.pickFolder();
      const again = () => source({ url: url.value, branch: branch.value, name: name.value }, undefined, leave);
      if (folder) await open(folder, true, again);
      else again();
    };
    showPopup(t("git.open"), [
      { label: t("git.location"), onClick: clone },
      { label: t("git.existing"), onClick: local },
      { label: t("common.back"), onClick: leave },
    ], form);
    if (error) invalid.focus();
    form.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing) return;
      event.preventDefault();
      popupActions.querySelector("button")?.click();
    });
  }

  function stamp(repo: Repository) {
    return [repo.branch, repo.revision.slice(0, 7)].filter(Boolean).join(" · ");
  }

  function choose(repo: Repository, leave: () => void) {
    const { sites, root } = repo;
    if (!sites.length) {
      return showPopup(t("git.empty"), [
        { label: t("common.back"), onClick: leave }, reveal(repo),
        { label: t("git.use"), onClick: () => mount(root) },
      ],
        resultPanel("read", folderName(root), t("git.config")));
    }
    const item = (site: GitSite): MenuItem => ({
      label: folderName(site.path), current: site.path === current, onClick: () => mount(site.path),
    });
    const groups = new Map<string, GitSite[]>();
    for (const site of sites) {
      const parent = site.relative.split("/").slice(0, -1).join("/");
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent)!.push(site);
    }
    const status = stamp(repo);
    const list = (focus?: string) => {
      const items: MenuItem[] = [];
      for (const [dir, folders] of groups) {
        if (sites.length > 5 && dir && folders.length > 1 && groups.size > 1) {
          items.push({
            label: dir, detail: t("git.count", { count: folders.length }),
            current: folders.some(site => site.path === current),
            onClick: () => showMenu(dir, folders.map(item), { status, back: () => list(dir) }),
          });
        } else {
          for (const site of folders) items.push({ ...item(site), detail: dir || (site.relative ? folderName(root) : undefined) });
        }
      }
      showMenu(t("git.choose"), items, { status, back: leave, focus });
    };
    list();
  }

  function menu(repo: Repository) {
    const again = () => menu(repo);
    const actions: MenuItem[] = [
      { label: t("git.check"), detail: repo.host, onClick: () => review(repo) },
    ];
    if (repo.sites.length > 1) actions.push({
      label: t("git.switch"), detail: t("git.count", { count: repo.sites.length }), onClick: () => choose(repo, again),
    });
    actions.push(reveal(repo), { label: t("git.other"), onClick: () => source(undefined, undefined, again) });
    showMenu(folderName(repo.root), actions, { back, status: stamp(repo), pose: "read" });
  }

  async function review(repo: Repository) {
    const again = () => menu(repo);
    const result = await wait(t("git.checking"), () => host.gitReview({ folder: repo.root }));
    if (!result) return;
    if (!result.ok) return problem(result.reason, again, repo, result.files);
    const { token, host: server, branch, from, to, changes } = result.data;
    const panel = document.createElement("div");
    panel.className = "git-review";
    const source = document.createElement("strong");
    source.textContent = server + " · " + branch + "  " + from.slice(0, 7) + " → " + to.slice(0, 7);
    const warning = document.createElement("p");
    warning.textContent = t("git.scope", { name: folderName(repo.root) });
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = t(changes.length === 1 ? "git.oneChange" : "git.changes", { count: changes.length });
    details.append(summary, fileList(changes));
    panel.append(source, warning, details);
    showPopup(t("git.confirm"), [
      { ...cancel, onClick: async () => { await host.gitCancel(); again(); } },
      { label: t("git.apply"), onClick: () => update(repo, token) },
    ], panel);
  }

  async function update(repo: Repository, token: GitReview["token"]) {
    const result = await wait(folderName(repo.root), () => host.gitApply({ token }), false);
    if (!result) return;
    if (!result.ok) return problem(result.reason, () => menu(repo), repo, result.files);
    const next = result.data;
    playSuccess();
    if (repo.sites.some(site => site.path === current) && !next.sites.some(site => site.path === current)) {
      current = undefined;
      forget();
      return choose(next, back);
    }
    showPopup(t("git.done"), [close, reveal(next)],
      resultPanel("magic", stamp(next), t("git.next")));
  }

  async function open(folder: string, chooseSite: boolean, leave: () => void) {
    const result = await host.gitOpen({ folder });
    if (!result.ok) return problem(result.reason, leave);
    if (chooseSite) choose(result.data, leave);
    else menu(result.data);
  }

  if (browse) return choose(browse, back);
  if (repository) return open(repository, false, back);
  source();
}
