/** Exercise a real Git checkout. The transport fixture serves its own files offline. */
import { expect, test } from "bun:test";
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { repositoryName, type GitResult } from "../shared/git";
import { gitHost, gitSites, repositoryRoot } from "./git";

const source = { url: "git@projects.test:artwo/sites.git", branch: "dev", name: "Mes sites" };
const config = "webette.config.ts";
const home = "websites/été";
const manual = "websites/manual";

function success<T>(result: GitResult<T>) {
  if (!result.ok) throw new Error(result.reason);
  return result.data;
}

function git(cwd: string, ...args: string[]) {
  const cmd = ["git", "-c", "user.name=Tester", "-c", "user.email=webette@example.org",
    "-c", "commit.gpgSign=false", "-c", "core.hooksPath=/dev/null", ...args];
  const result = Bun.spawnSync(cmd, { cwd, stdin: "ignore", env: { ...process.env } });
  if (result.exitCode) throw new Error(result.stderr.toString());
  return result.stdout.toString().trim();
}

function write(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function commit(folder: string) {
  git(folder, "add", "-A");
  git(folder, "commit", "-qm", "Save");
  return git(folder, "rev-parse", "HEAD");
}

function project() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "webette-git-")));
  const remote = join(dir, "server");
  const root = join(dir, source.name);
  const oldPath = process.env.PATH;
  mkdirSync(remote);
  git(remote, "init", "-q", "--template=", "-b", "dev");
  write(join(remote, home, config), 'throw new Error("Do not load me")');
  write(join(remote, manual, config), "export default {}");
  write(join(remote, ".gitignore"), "_public/\n.webette/\nignored.txt\n");
  write(join(remote, home, "Hello.md"), "Before");
  const head = commit(remote);
  const service = gitSites(async () => dir, async () => false);
  // Only the test process gets this SSH client. No SSH keys or network required.
  if (process.platform !== "win32") {
    writeFileSync(join(dir, "ssh"), "#!" + Bun.which("sh") +
      '\nexec git upload-pack "$(dirname "$0")/server"\n', { mode: 0o700 });
    process.env.PATH = dir + delimiter + oldPath;
  }
  return {
    service, root, remote, dir, head,
    [Symbol.dispose]() {
      process.env.PATH = oldPath;
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

test("recognize forge addresses without accepting passwords, helpers, options or local paths", () => {
  for (const [url, host] of [
    ["https://tangled.org/artwo.xyz/webette", "tangled.org"],
    ["artwo.xyz@tangled.org:artwo.xyz/webette", "tangled.org"],
    ["git@github.com:someone/webette.git", "github.com"],
    ["ssh://git@gitlab.company:2202/team/website.git", "gitlab.company:2202"],
    ["https://codeberg.org/owner/pages.git/", "codeberg.org"],
  ] as const) expect(gitHost(url)).toBe(host);
  expect(repositoryName(source.url)).toBe("sites");
  expect(repositoryName("https://tangled.org/artwo.xyz/webette/")).toBe("webette");
  for (const url of [
    "", "-oProxyCommand=foo", "--upload-pack=foo", "ext::command", "file:///tmp/site", "git://git.example/site",
    "C:\\Sites", "//server/files", "/tmp/local", "https://name:secret@work/site", "https://secret@work/site",
    "ssh://git:secret@work/site", "https://test/site?token=abc", "git@-option:sites", "git@host:two\nlines",
    "https://example.org", "https:///site", "http://example.org/website", "ssh://-p123/project",
  ]) expect(gitHost(url)).toBeUndefined();
});

test("reject invalid requests before opening the picker and keep Git optional for ordinary folders", async () => {
  const service = gitSites(async () => { throw new Error("unexpected picker"); }, async () => false);
  for (const branch of ["--config", "x:other", "x~2", "dev..other", "/main", "dev*", "a[1", "one.lock"]) {
    expect(await service.clone({ ...source, branch })).toEqual({ ok: false, reason: "branch" });
  }
  for (const name of ["..", "dir/", "C:\\folder", ".git", "prn", "aux.txt", "a."]) {
    expect(await service.clone({ ...source, name })).toEqual({ ok: false, reason: "name" });
  }
  expect(await service.clone({ ...source, url: "ext::foo" })).toEqual({ ok: false, reason: "address" });
  expect(await gitSites(async () => null, async () => false).clone(source)).toEqual({ ok: false, reason: "cancelled" });
  expect(await gitSites(async () => null, async () => true).clone(source)).toEqual({ ok: false, reason: "busy" });
  expect(repositoryRoot("relative")).toBeUndefined();
});

test("recognize linked worktrees and list tracked regular configurations without running any site code", async () => {
  using fixture = project();
  const { service, root, remote, head } = fixture;
  git(remote, "worktree", "add", "--detach", root, head);
  write(join(root, "untracked", config), "export default {}");
  expect(repositoryRoot(join(root, manual))).toBe(root);
  const result = success(await service.open(join(root, manual)));
  expect(result.sites.map(item => item.relative)).toEqual([manual, home]);
  expect(result.revision).toBe(head);
  expect(result.branch).toBe("");
  expect(await service.review(root)).toEqual({ ok: false, reason: "upstream" });
  if (process.platform !== "win32") {
    rmSync(join(root, home), { recursive: true });
    symlinkSync(join(remote, home), join(root, home));
    expect(success(await service.open(root)).sites.map(site => site.relative)).toEqual([manual]);
  }
});

test("require Git to confirm the working folder, including below a short Windows temp path", async () => {
  using fixture = project();
  const { service, remote } = fixture;
  const opened = success(await service.open(join(remote, home)));
  expect(opened.root).toBe(remote);
  expect(opened.sites.map(site => site.relative)).toEqual([manual, home]);
  // The marker is still here, but Git now considers its parent the root.
  git(remote, "config", "core.worktree", "../..");
  expect(await service.open(remote)).toEqual({ ok: false, reason: "local" });
  expect(await service.review(remote)).toEqual({ ok: false, reason: "local" });
});

test("reserve a fresh folder even if the existing destination is empty", async () => {
  using fixture = project();
  mkdirSync(fixture.root);
  expect(await fixture.service.clone(source)).toEqual({ ok: false, reason: "exists" });
  expect(existsSync(fixture.root)).toBe(true);
});

const offline = test.if(process.platform !== "win32");

offline("clone once, review the whole branch and apply only the exact revision shown", async () => {
  using fixture = project();
  const { service, root, remote, head } = fixture;
  const copy = success(await service.clone({ ...source, branch: "" }));
  expect(copy.branch).toBe("dev");
  expect(copy.host).toBe("projects.test");
  expect(copy.root).toBe(root);
  expect(copy.sites).toHaveLength(2);
  expect(await service.review(root)).toEqual({ ok: false, reason: "current" });
  write(join(remote, home, "Hello.md"), "After");
  write(join(remote, "Notes", config), "throw new Error()");
  rmSync(join(remote, manual, config));
  const next = commit(remote);
  const review = success(await service.review(join(root, home)));
  expect(review.to).toBe(next);
  expect(review.from).toBe(head);
  expect(review.changes).toEqual(["+ Notes/" + config, "− " + manual + "/" + config, "~ " + home + "/Hello.md"]);
  expect(git(root, "rev-parse", "HEAD")).toBe(head);
  expect(readFileSync(join(root, home, "Hello.md"), "utf8")).toBe("Before");
  const updated = success(await service.apply(review.token));
  expect(updated.revision).toBe(next);
  expect(updated.sites.map(site => site.relative)).toEqual(["Notes", home]);
  expect(git(root, "status", "--porcelain")).toBe("");
  expect(await service.apply(review.token)).toEqual({ ok: false, reason: "changed" });
});

offline("protect edits in a sibling folder before fetching and between review and confirmation", async () => {
  using fixture = project();
  const { service, root, remote, head } = fixture;
  success(await service.clone(source));
  write(join(remote, home, "Hello.md"), "From remote");
  commit(remote);
  write(join(root, manual, "unsaved.txt"), "Keep this");
  expect(await service.review(join(root, home))).toEqual({ ok: false, reason: "dirty", files: [manual + "/unsaved.txt"] });
  expect(git(root, "rev-parse", "origin/dev")).toBe(head);
  rmSync(join(root, manual, "unsaved.txt"));
  const request = success(await service.review(root));
  write(join(root, manual, config), "Keep this change too");
  git(root, "add", "-A");
  expect(await service.apply(request.token)).toEqual({ ok: false, reason: "dirty", files: [manual + "/" + config] });
  expect(git(root, "rev-parse", "HEAD")).toBe(head);
  expect(readFileSync(join(root, manual, config), "utf8")).toBe("Keep this change too");
  commit(root);
  expect(await service.review(root)).toEqual({ ok: false, reason: "diverged" });
});

offline("do not overwrite ignored files or follow a switched branch after a review", async () => {
  using fixture = project();
  const { service, root, remote, head } = fixture;
  success(await service.clone(source));
  write(join(remote, "ignored.txt"), "Remote");
  git(remote, "add", "-f", "ignored.txt");
  commit(remote);
  const request = success(await service.review(root));
  git(root, "switch", "-qc", "alternate", "--track", "origin/dev");
  expect(await service.apply(request.token)).toEqual({ ok: false, reason: "changed" });
  git(root, "switch", "-q", "dev");
  write(join(root, "ignored.txt"), "Local");
  const next = success(await service.review(root));
  expect(await service.apply(next.token)).toEqual({ ok: false, reason: "conflict" });
  expect(readFileSync(join(root, "ignored.txt"), "utf8")).toBe("Local");
  expect(git(root, "rev-parse", "HEAD")).toBe(head);
});

offline("cancel a review and refuse a different remote or revision before confirmation", async () => {
  using fixture = project();
  const { service, root, remote } = fixture;
  success(await service.clone(source));
  write(join(remote, home, "Hello.md"), "After");
  commit(remote);
  const first = success(await service.review(root));
  service.cancel();
  expect(await service.apply(first.token)).toEqual({ ok: false, reason: "changed" });
  const second = success(await service.review(root));
  git(root, "remote", "set-url", "origin", "git@elsewhere.test:other.git");
  expect(await service.apply(second.token)).toEqual({ ok: false, reason: "changed" });
  git(root, "remote", "set-url", "origin", "https://secret@work/site");
  expect(await service.review(root)).toEqual({ ok: false, reason: "upstream" });
  const repo = success(await service.open(root));
  expect(repo.host).toBeUndefined();
  expect(JSON.stringify(repo)).not.toContain("secret");
});

test("do not start a second operation while choosing a directory or after cancelling", async () => {
  using fixture = project();
  let choose!: (dir: string) => void;
  const picker = new Promise<string>(resolve => { choose = resolve; });
  const service = gitSites(() => picker, async () => false);
  const pending = service.clone(source);
  expect(await service.review(fixture.remote)).toEqual({ ok: false, reason: "busy" });
  service.cancel();
  choose(fixture.dir);
  expect(await pending).toEqual({ ok: false, reason: "cancelled" });
  expect(existsSync(fixture.root)).toBe(false);
});

test("a chosen folder still works when Git is absent", async () => {
  using fixture = project();
  const previous = process.env.PATH;
  try {
    process.env.PATH = fixture.remote;
    expect(repositoryRoot(join(fixture.remote, manual))).toBe(fixture.remote);
    expect(await fixture.service.clone(source)).toEqual({ ok: false, reason: "missing" });
  } finally {
    process.env.PATH = previous;
  }
});

offline("leave operations in progress alone and refuse a newer target between review and confirmation", async () => {
  using fixture = project();
  const { root, remote, service, head } = fixture;
  success(await service.clone(source));
  const lock = join(root, ".git", "index.lock");
  write(lock, "in use");
  expect(await service.review(root)).toEqual({ ok: false, reason: "operation" });
  rmSync(lock);
  write(join(remote, home, "Hello.md"), "A");
  commit(remote);
  const check = success(await service.review(root));
  write(join(remote, home, "Hello.md"), "B");
  commit(remote);
  git(root, "fetch", "-q", "origin");
  expect(await service.apply(check.token)).toEqual({ ok: false, reason: "changed" });
  expect(git(root, "rev-parse", "HEAD")).toBe(head);
});

offline("an absent branch leaves no empty destination behind", async () => {
  using fixture = project();
  expect(await fixture.service.clone({ ...source, branch: "not-here" })).toEqual({ ok: false, reason: "connect" });
  expect(existsSync(fixture.root)).toBe(false);
});
