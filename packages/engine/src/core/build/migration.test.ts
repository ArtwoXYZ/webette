/** The last run in an old site could have been Test. Only Build may move that model. */
import { expect, test } from "bun:test";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { testSite } from "../test-site";
import { reviewBuild } from "./public";

const first = new Date("2024-12-01T10:00:00Z");
const next = new Date("2026-03-01T12:00:00Z");
const entry = "entries/posts/one.json";
const draft = "entries/posts/draft.json";

for (const overwrite of ["replace-all", "replace-files"]) {
  test(overwrite + " migrates dates and retains the original model, including drafts, only on success", async () => {
    using site = testSite({
      "index/intro.md": "Intro",
      "About/readme.md": "About us",
      "Posts/index/intro.md": "Letters",
      "Posts/One/start.md": "Original",
      "Posts/Draft/start.md": "Unpublished",
      "Posts/Draft/draft.webt": "",
    });
    const output = join(site.root, "out/site");
    const journal = join(site.root, "local/journal");
    const legacy = join(output, "_model");
    const backup = join(journal, "previous-model");
    site.tool({ build: { overwrite, outputDirName: "out/site" }, logging: { dirName: "local/journal" } });
    {
      await using old = await site.preview({ now: first });
      await old.render();
      cpSync(old.output, output, { recursive: true });
      cpSync(old.model, legacy, { recursive: true });
    }
    const read = (root: string, name: string) => readFileSync(join(root, name), "utf8");
    const before = read(legacy, entry);
    const secret = read(legacy, draft);
    expect(secret).toContain("Unpublished");
    expect(read(output, "posts/draft/index.html")).toContain("Unpublished");
    const expected = ["indexes/root.json", "indexes/collections/posts.json", entry, "root-entries/about.json"]
      .map(file => [file, read(legacy, file)] as const);

    await using preview = await site.preview({ now: next });
    await preview.render();
    expect(preview.readModel(entry)).toEqual(before);
    await site.build({ now: next, exportModel: { only: true } });
    expect(read(legacy, draft)).toBe(secret);
    expect(existsSync(backup)).toBeFalse();

    // Exercise rollback after the public pages have moved and the old model has been saved.
    site.write("local/journal/build/important.txt", "Personal notes");
    await expect(site.build({ now: next })).rejects.toThrow("other files");
    expect(read(legacy, entry)).toBe(before);
    expect(read(legacy, draft)).toBe(secret);
    expect(read(output, "posts/draft/index.html")).toContain("Unpublished");
    expect(read(journal, "build/important.txt")).toBe("Personal notes");
    expect(existsSync(backup)).toBeFalse();
    expect(readdirSync(join(site.root, "out"))).toEqual(["site"]);
    rmSync(join(journal, "build/important.txt"));

    const result = await site.build({ now: next });
    expect(result.outputDir).toBe(output);
    expect(result.exportDir).toBe(join(journal, "build/model"));
    for (const [name, content] of expected) {
      expect(read(result.exportDir, name)).toBe(content);
      expect(read(backup, name)).toBe(content);
    }
    expect(read(backup, draft)).toBe(secret);
    expect(existsSync(legacy)).toBeFalse();
    expect(existsSync(join(output, "posts/draft"))).toBeFalse();
    expect(existsSync(join(result.exportDir, draft))).toBeFalse();
    site.write("Posts/One/start.md", "Edited");
    await site.build({ now: next });
    const updated = JSON.parse(read(result.exportDir, entry));
    expect(updated).toMatchObject({ createdAt: first.toISOString(), updatedAt: next.toISOString() });
    expect(updated.blocks[0]).toMatchObject({ createdAt: first.toISOString(), updatedAt: next.toISOString() });
    expect(read(backup, entry)).toBe(before);
    expect(read(backup, draft)).toBe(secret);
    expect(existsSync(site.output)).toBeFalse();
  });
}

test("a review cannot write into the site or replace a folder that was already there", async () => {
  using site = testSite({ "Page/start.md": "Hello" });
  using other = testSite({ "keep/file": "Important" });
  await site.build();
  await expect(reviewBuild(site.root, join(site.output, "snapshot"))).rejects.toThrow("outside");
  await expect(reviewBuild(site.root, join(other.root, "keep"))).rejects.toThrow();
  expect(await Bun.file(join(other.root, "keep/file")).text()).toBe("Important");
  expect(site.exists("snapshot")).toBeFalse();
});
