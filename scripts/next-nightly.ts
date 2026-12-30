/** Choose one edition for all systems, starting from the last public build. */
import { parseNightly } from "../packages/app/src/shared/nightly";

export function nextNightly(previous: string | null, now: Date): string {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(now);
  const last = previous === null ? undefined : parseNightly(previous);
  if (previous !== null && !last) throw new Error("Cannot read the published Nightly version.");
  if (last && last.date > today) throw new Error("The published Nightly is ahead of the build date.");
  const sequence = last?.date === today ? last.sequence + 1 : 1;
  return `${today.replaceAll("-", ".")}.${sequence}`;
}

if (import.meta.main) {
  const manifest = process.argv[2];
  const version = manifest ? (await Bun.file(manifest).json()).version : null;
  if (manifest && typeof version !== "string") throw new Error("Missing version in the published manifest.");
  console.log(nextNightly(version, new Date()));
}
