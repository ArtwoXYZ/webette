/**
 * Path utilities (POSIX normalization, route helpers).
 */
import * as path from "node:path";

export const normalizePosixPath = (value: string): string => value.replace(/\\/g, "/");

/** A path stored in a site must work inside the output on every supported OS. */
export function checkOutputName(value: unknown): asserts value is string {
  if (typeof value !== "string" || value.split("/").some(part =>
    !part || part.startsWith(".") || /[\\:\0]|[. ]$/.test(part) || part.toLowerCase() === "_model"
  )) {
    throw new Error(`Expected a relative folder inside the output: ${String(value)}`);
  }
}

/** Normalize a media output dir: resolve relative paths under rootDir/outputDirName. */
export function normalizeAssetOutputDir(
  rootDir: string,
  outputDirName: string,
  raw: unknown,
  fallback: string
): string {
  const candidate = typeof raw === "string" && raw.trim() ? raw.trim() : fallback;
  checkOutputName(candidate);
  return path.join(rootDir, outputDirName, candidate);
}

/** Ensure a route starts with a leading slash. */
export const normalizeLeadingSlash = (route: string): string =>
  route.startsWith("/") ? route : `/${route}`;

/** Strip leading and trailing slashes from a route segment. */
export const normalizeRouteSlashes = (route: string): string =>
  route.replace(/^\/+/, "").replace(/\/+$/, "");

/** Normalize a collection path for use as a lookup key (posix + strip slashes). */
export function normalizeCollectionPathKey(value: string | undefined): string {
  return normalizeRouteSlashes(normalizePosixPath(value ?? ""));
}

/** Get the parent collection path key (posix dirname, empty string for root). */
export function resolveParentPathKey(collectionPath: string): string {
  const normalized = normalizeCollectionPathKey(collectionPath);
  if (!normalized) return "";
  const parent = path.posix.dirname(normalized);
  return parent === "." ? "" : parent;
}

const escapedExtCache = new Map<string, string>();
/** Escape a file extension for safe use in a RegExp pattern. */
export function normalizeExtForRegex(ext: string): string {
  if (escapedExtCache.has(ext)) return escapedExtCache.get(ext)!;
  const escaped = ext.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  escapedExtCache.set(ext, escaped);
  return escaped;
}
