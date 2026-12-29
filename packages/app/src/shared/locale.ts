/** The saved choice takes precedence over the desktop's message language. */
import { normalizeLocale, type Locale } from "webette/messages";
export { normalizeLocale, type Locale };

// Bun's formatter can report en-US even on a French desktop. On systems
// without a POSIX locale the window will use the webview's own language.
export function desktopLocale(saved: unknown, env: Record<string, string | undefined>): Locale | null {
  if (saved === "en" || saved === "fr") return saved;
  const raw = env.LC_ALL || env.LC_MESSAGES || env.LANG;
  if (!raw || /^(C|POSIX)(?:$|\.)/i.test(raw)) return null;
  return normalizeLocale(raw);
}
