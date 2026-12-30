/** Git stays on the desktop. A checkout is an ordinary folder, even when offline. */
import { lstatSync, realpathSync } from "node:fs";
import { mkdir, rmdir } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { portableName } from "../shared/portable-name";
import type { GitProblem, GitResult, GitReview, GitSource, Repository } from "../shared/git";

class GitError extends Error {
  constructor(public reason: GitProblem, public files?: string[]) { super(reason); }
}

// Linked worktrees use a file instead of a directory. Ordinary site folders
// need no Git process, even when they belong to a checkout.
export function repositoryRoot(folder: string) {
  try {
    if (!isAbsolute(folder)) return;
    for (let dir = resolve(folder); ; dir = dirname(dir)) {
      const marker = lstatSync(join(dir, ".git"), { throwIfNoEntry: false });
      if (marker) return marker.isFile() || marker.isDirectory() ? dir : undefined;
      if (dir === dirname(dir)) break;
    }
  } catch {
    // Lack of access to an ancestor must not prevent ordinary folder use.
  }
}

// Accept the clone addresses supplied by forges, never a transport command,
// a local path, a password, or a token in the URL.
export function gitHost(url: string): string | undefined {
  if (typeof url !== "string" || url.length > 2048 || /[\s\\?#\x00-\x1f\x7f]/.test(url)) return;
  const scp = /^[\w.][\w.-]*@([\w][\w.-]*):([^:]+)$/.exec(url);
  if (scp && !scp[2]!.startsWith("-")) return scp[1];
  if (!/^(https|ssh):\/\/[^/]/.test(url)) return;
  try {
    const address = new URL(url);
    if (!address.hostname || address.hostname.startsWith("-") || address.pathname === "/" ||
        address.password || (address.username &&
          (address.protocol !== "ssh:" || !/^[\w.][\w.-]*$/.test(address.username)))) return;
    return address.host;
  } catch {
    return;
  }
}

function validBranch(branch: string) {
  return typeof branch === "string" && branch.length <= 255 && !/^[-/]/.test(branch) &&
    !/[\s\\~^:?*[\x00-\x1f\x7f]|\.\.|@\{|\/\/|(^|\/)\.|[./]$|\.lock(\/|$)/.test(branch);
}

const options = [
  "--no-pager", "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false",
  "-c", "submodule.recurse=false", "-c", "maintenance.auto=false",
];

function gitExecutable() {
  const executable = Bun.which("git", { PATH: process.env.PATH });
  if (!executable) throw new GitError("missing");
  return executable;
}

async function git(root: string, args: string[], problem: GitProblem = "local", signal?: AbortSignal) {
  const child = Bun.spawn([gitExecutable(), ...options, "-C", root, ...args], {
    stdin: "ignore", stdout: "pipe", stderr: "ignore", signal, timeout: 240_000,
    env: {
      ...process.env,
      GIT_DIR: undefined, GIT_WORK_TREE: undefined, GIT_INDEX_FILE: undefined,
      GIT_COMMON_DIR: undefined, GIT_OBJECT_DIRECTORY: undefined,
      GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "", SSH_ASKPASS_REQUIRE: "never",
      GCM_INTERACTIVE: "never", GIT_ALLOW_PROTOCOL: "https:ssh",
      GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0",
      GIT_SSH_COMMAND: "ssh -oBatchMode=yes -oStrictHostKeyChecking=yes -oUpdateHostKeys=no " +
        "-oClearAllForwardings=yes -oForwardAgent=no -oPermitLocalCommand=no -oConnectTimeout=15",
    },
  });
  const reader = child.stdout.getReader();
  const decoder = new TextDecoder();
  let output = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    output += decoder.decode(value, { stream: true });
    if (output.length > 4 * 1024 * 1024) {
      child.kill();
      throw new GitError("large");
    }
  }
  if (await child.exited !== 0) throw new GitError(problem);
  return (output + decoder.decode()).replace(/\r?\n$/, "");
}

async function revision(root: string) {
  const head = await git(root, ["rev-parse", "--symbolic-full-name", "HEAD"]);
  const revision = await git(root, ["rev-parse", "--verify", "HEAD"]);
  return { branch: head.startsWith("refs/heads/") ? head.slice(11) : "", revision };
}

async function checkoutRoot(folder: string) {
  const found = repositoryRoot(folder);
  if (!found) throw new GitError("local");
  const root = realpathSync(found);
  // Windows can give the picker a short name and Git the long name of
  // the same folder. Ask Git whether there is a prefix inside the worktree.
  const position = await git(root, ["rev-parse", "--is-inside-work-tree", "--show-prefix"]);
  if (position.trimEnd() !== "true") throw new GitError("local");
  return root;
}

async function inspect(folder: string): Promise<Repository> {
  const root = await checkoutRoot(folder);
  const tracked = await git(root, ["ls-files", "-z", "--", ":(glob)**/webette.config.ts"]);
  const sites: Repository["sites"] = [];
  for (const file of new Set(tracked.split("\0"))) {
    if (!file || /[\x00-\x1f\\]|(^|\/)(node_modules|_public|\.webette)\//.test(file)) continue;
    const config = join(root, file);
    if (!lstatSync(config, { throwIfNoEntry: false })?.isFile() || relative(config, realpathSync(config))) continue;
    sites.push({ path: dirname(config), relative: file.slice(0, -"webette.config.ts".length).replace(/\/$/, "") });
  }
  const { branch, revision: head } = await revision(root);
  const host = await upstream(root, branch).then(source => source.host, () => undefined);
  return { root, branch, revision: head, host, sites };
}

async function upstream(root: string, branch: string) {
  if (!branch || !validBranch(branch)) throw new GitError("upstream");
  const [remote, ref, tracking] = (await git(root, [
    "for-each-ref", "--format=%(upstream:remotename)%00%(upstream:remoteref)%00%(upstream)", "refs/heads/" + branch,
  ])).split("\0");
  if (!remote || !/^[\w][\w.-]*$/.test(remote) || !ref?.startsWith("refs/heads/") ||
      !tracking?.startsWith("refs/remotes/" + remote + "/")) throw new GitError("upstream");
  const url = await git(root, ["remote", "get-url", remote], "upstream");
  const host = gitHost(url);
  if (!host) throw new GitError("upstream");
  return { remote, ref, tracking, host, url };
}

async function checkout(root: string) {
  const dir = await git(root, ["rev-parse", "--absolute-git-dir"]);
  const operations = ["MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-apply", "rebase-merge", "sequencer", "index.lock"];
  if (operations.some(name => lstatSync(join(dir, name), { throwIfNoEntry: false }))) throw new GitError("operation");
  const { branch, revision: head } = await revision(root);
  const target = await upstream(root, branch);
  // A sibling site in the same checkout can have unsaved work too.
  const changed = await git(root, ["status", "--porcelain", "-z", "--no-renames", "--untracked-files=normal", "--ignore-submodules=none"]);
  if (changed) {
    const files = changed.split("\0").filter(Boolean).map(line => line.slice(3).replace(/[\x00-\x1f]/g, " "));
    throw new GitError("dirty", files);
  }
  return { root, branch, head, ...target };
}

type Pending = { token: string; source: Awaited<ReturnType<typeof checkout>>; to: string };

export function gitSites(pickFolder: () => Promise<string | null>, serving: () => Promise<boolean>) {
  let pending: Pending | undefined;
  let active: AbortController | undefined;

  async function run<T>(work: (signal: AbortSignal) => Promise<T>): Promise<GitResult<T>> {
    if (active) return { ok: false, reason: "busy" };
    const task = active = new AbortController();
    try {
      if (await serving()) throw new GitError("busy");
      const data = await work(task.signal);
      return { ok: true, data };
    } catch (error) {
      if (task.signal.aborted) return { ok: false, reason: "cancelled" };
      if (error instanceof GitError && error.files) return { ok: false, reason: error.reason, files: error.files };
      return { ok: false, reason: error instanceof GitError ? error.reason : "local" };
    } finally {
      active = undefined;
    }
  }

  return {
    cancel() {
      pending = undefined;
      active?.abort();
      return true;
    },
    open: (folder: string) => run(() => inspect(folder)),
    clone: ({ url, branch, name }: GitSource) => run(async signal => {
      gitExecutable();
      if (!gitHost(url)) throw new GitError("address");
      if (!validBranch(branch)) throw new GitError("branch");
      if (!portableName(name)) throw new GitError("name");
      const parent = await pickFolder();
      if (!parent || signal.aborted) throw new GitError("cancelled");
      if (!isAbsolute(parent)) throw new GitError("write");
      const root = join(parent, name);
      try {
        await mkdir(root);
      } catch (error) {
        throw new GitError((error as NodeJS.ErrnoException).code === "EEXIST" ? "exists" : "write");
      }
      try {
        await git(parent, ["clone", "--quiet", "--no-recurse-submodules", "--template=",
          ...branch ? ["--branch", branch] : [], "--", url, root], "connect", signal);
      } catch (error) {
        // Never recursively delete a folder that someone may already be using.
        await rmdir(root).catch(() => {});
        throw error;
      }
      return inspect(root);
    }),
    review: (folder: string) => run<GitReview>(async signal => {
      pending = undefined;
      const root = await checkoutRoot(folder);
      const source = await checkout(root);
      const { head, branch, host, remote, ref, tracking } = source;
      // Fetch just the tracked branch. No implicit prune, tag or submodule updates.
      await git(root, ["fetch", "--quiet", "--no-tags", "--no-prune", "--no-recurse-submodules",
        "--no-write-fetch-head", "--refmap=", "--", remote, ref + ":" + tracking], "connect", signal);
      const to = await git(root, ["rev-parse", "--verify", tracking + "^{commit}"]);
      if (head === to) throw new GitError("current");
      await git(root, ["merge-base", "--is-ancestor", head, to], "diverged");
      const names = await git(root, ["diff", "--name-status", "-z", "--no-renames", "--no-ext-diff",
        "--no-textconv", head, to, "--"]);
      const changes: string[] = [];
      const parts = names.split("\0");
      for (let i = 0; i + 1 < parts.length; i += 2) {
        const sign = parts[i] === "D" ? "−" : parts[i] === "A" ? "+" : "~";
        changes.push(sign + " " + parts[i + 1]!.replace(/[\x00-\x1f]/g, " "));
      }
      if (signal.aborted) throw new GitError("cancelled");
      const token = crypto.randomUUID();
      pending = { source, token, to };
      return { token, branch, host, from: head, to, changes };
    }),
    apply: (token: string) => run(async () => {
      const request = pending;
      pending = undefined;
      if (!request || request.token !== token) throw new GitError("changed");
      const { source, to } = request;
      const { root } = source;
      if (root !== await checkoutRoot(root)) throw new GitError("changed");
      const now = await checkout(root);
      if (now.head !== source.head || now.branch !== source.branch || now.url !== source.url ||
          now.tracking !== source.tracking || now.ref !== source.ref ||
          await git(root, ["rev-parse", "--verify", now.tracking]) !== to) throw new GitError("changed");
      // Use the reviewed commit, never a second pull or an automatic stash.
      await git(root, ["merge", "--ff-only", "--no-autostash", "--no-overwrite-ignore", "--no-stat", to], "conflict");
      const updated = await inspect(root);
      if (updated.revision !== to) throw new GitError("changed");
      return updated;
    }),
  };
}
