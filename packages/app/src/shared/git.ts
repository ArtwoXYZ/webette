/** The console sees folder names and review results, never Git's credentials or output. */
export type GitSource = { url: string; branch: string; name: string };
export type GitSite = { path: string; relative: string };
export type Repository = {
  root: string;
  branch: string;
  revision: string;
  host?: string;
  sites: GitSite[];
};
export type GitReview = {
  token: string;
  branch: string;
  host: string;
  from: string;
  to: string;
  changes: string[];
};
export type GitProblem = "missing" | "address" | "branch" | "name" | "exists" | "write" |
  "connect" | "local" | "busy" | "cancelled" | "upstream" | "dirty" | "diverged" |
  "current" | "changed" | "conflict" | "large" | "operation";
export type GitResult<T> = { ok: true; data: T } | { ok: false; reason: GitProblem; files?: string[] };

export function repositoryName(url: string) {
  return url.trim().replace(/\/+$/, "").split(/[/:]/).pop()?.replace(/\.git$/i, "") ?? "";
}
