/** The saved choice takes precedence over the desktop's message language. */
export type Locale = "en" | "fr";

export function normalizeLocale(raw?: string | null): Locale {
  return typeof raw === "string" && /^fr(?:$|[-_.@])/i.test(raw) ? "fr" : "en";
}

// Bun's formatter can report en-US even on a French desktop. On systems
// without a POSIX locale the window will use the webview's own language.
export function desktopLocale(saved: unknown, env: Record<string, string | undefined>): Locale | null {
  if (saved === "en" || saved === "fr") return saved;
  const raw = env.LC_ALL || env.LC_MESSAGES || env.LANG;
  if (!raw || /^(C|POSIX)(?:$|\.)/i.test(raw)) return null;
  return normalizeLocale(raw);
}
