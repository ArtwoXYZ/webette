import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rememberFolder } from "./recent-folders";

test("recent folders move to the front, skip missing folders and never evaluate config", () => {
  const dir = mkdtempSync(join(tmpdir(), "webette-recent-"));
  const file = join(dir, "webette.config.ts");
  try {
    writeFileSync(file, 'throw new Error("should not run")');
    expect(rememberFolder(["a", dir, "b"], dir)).toEqual([dir, "a", "b"]);
    expect(rememberFolder(["a", "b", "c", "d", "e"], dir)).toEqual([dir, "a", "b", "c", "d"]);
    expect(rememberFolder([dir, file], file)).toEqual([dir]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  expect(rememberFolder(["a", dir, "b"], dir)).toEqual(["a", "b"]);
});
