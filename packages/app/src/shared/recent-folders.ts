/** Check the selected path without loading any of the site's code. */
import { statSync } from "node:fs";

export const MAX_RECENT_FOLDERS = 5;

export function rememberFolder(current: string[], selected: string) {
  const others = current.filter(path => path !== selected);
  try {
    if (statSync(selected).isDirectory()) return [selected, ...others].slice(0, MAX_RECENT_FOLDERS);
  } catch {
    // A folder can move or a removable drive can be unplugged between visits.
  }
  return others;
}
