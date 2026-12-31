/** Exercise the ZIP and the destination folder together, including abandoned inserts. */
import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, readdirSync, mkdirSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { zipSync } from "fflate";
import { cartridgeSlot, packFiles, starterConfig, type StarterManifest } from "./cartridge";

const bytes = (text: string) => new TextEncoder().encode(text);
const image = new Uint8Array(await Bun.file(join(import.meta.dir,
  "../../icons/icon.iconset/icon_128x128.png")).arrayBuffer());

function fixture() {
  const parent = mkdtempSync(join(tmpdir(), "webette-starter-"));
  const file = join(parent, "demo.zip");
  const manifest: StarterManifest = {
    format: 1, id: "blog", name: "Blog", description: "A small blog.", author: "webette",
    license: "Apache-2.0", webette: "2026.1.0", title: "L’été", lang: "fr",
    label: "_starter/label.png", preview: "_starter/label.png",
  };
  const files: Record<string, Uint8Array> = {
    "README.md": bytes("Start here."),
    "webette.config.ts": bytes(starterConfig(manifest)),
    "_starter/manifest.json": bytes(JSON.stringify(manifest)),
    "_starter/label.png": image,
    "_templates/wrapper/wrapper.hbs": bytes("wrapper"),
    "_templates/layout/index.hbs": bytes("index"),
    "_templates/layout/post.hbs": bytes("post"),
    "_templates/layout/not-found.hbs": bytes("404"),
    "_templates/layout/access-forbidden.hbs": bytes("403"),
    "Posts/Été/01.md": bytes("Hello!"),
  };
  return {
    parent, file, manifest, files, slot: cartridgeSlot(),
    save: () => Bun.write(file, packFiles(files)),
    [Symbol.dispose]() { rmSync(parent, { recursive: true, force: true }); },
  };
}

function withPlugins(f: ReturnType<typeof fixture>) {
  const manifest: StarterManifest = { ...f.manifest, format: 2, plugins: ["first", "second"] };
  f.files["_starter/manifest.json"] = bytes(JSON.stringify(manifest));
  f.files["webette.config.ts"] = bytes(starterConfig(manifest));
  for (const id of manifest.plugins) {
    f.files[`_plugins/${id}/${id}.js`] = bytes('throw new Error("Never run code during insertion")');
  }
  f.files["_templates/assets/portfolio.js"] = bytes("throw new Error()");
  f.files["Films/01 Test.mp4"] = bytes("Film");
  return manifest;
}

test("one decision covers the complete cartridge, without loading its code", async () => {
  using f = fixture();
  const manifest = withPlugins(f);
  await f.save();
  const result = await f.slot.insert(f.file);
  if (!result.ok) throw new Error(result.reason);
  const { token, plugins } = result.data;
  expect(plugins).toEqual(manifest.plugins);
  expect(await f.slot.create(f.parent, "Mica", token)).toEqual({ ok: false, reason: "untrusted" });
  expect(await f.slot.create(f.parent, "Mica", token, false)).toEqual({ ok: false, reason: "untrusted" });
  expect(readdirSync(f.parent)).toEqual(["demo.zip"]);
  const folder = join(f.parent, "Mica");
  expect(await f.slot.create(f.parent, "Mica", token, true)).toEqual({ ok: true, data: folder });
  for (const [file, contents] of Object.entries(f.files)) {
    expect(Buffer.from(await Bun.file(join(folder, file)).bytes()).equals(contents)).toBeTrue();
  }
  expect(await f.slot.create(f.parent, "Again", token, true)).toEqual({ ok: false, reason: "changed" });
});

test("a complete cartridge can carry music and sound cues alongside its videos", async () => {
  using f = fixture();
  for (const ext of ["mp3", "wav", "ogg", "flac", "m4a", "aac"]) {
    f.files["_media/Sounds/Bell." + ext] = bytes("A bell");
  }
  await f.save();
  expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
  withPlugins(f);
  await f.save();
  const result = await f.slot.insert(f.file);
  if (!result.ok) throw new Error(result.reason);
  const site = await f.slot.create(f.parent, "Station", result.data.token, true);
  if (!site.ok) throw new Error(site.reason);
  expect(await Bun.file(join(site.data, "_media/Sounds/Bell.mp3")).text()).toBe("A bell");
  for (const name of ["_plugins/first/theme.mp3", "_media/Sounds/Bell.mp3.js"]) {
    await Bun.write(f.file, packFiles({ ...f.files, [name]: bytes("ignored") }));
    expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
  }
});

test("ejecting, reopening or changing a plugin requires a new decision", async () => {
  using f = fixture();
  withPlugins(f);
  await f.save();
  async function insert() {
    const result = await f.slot.insert(f.file);
    if (!result.ok) throw new Error(result.reason);
    return result.data.token;
  }
  const first = await insert();
  f.slot.eject();
  const next = await insert();
  const changed = { ok: false, reason: "changed" } as const;
  expect(await f.slot.create(f.parent, "Site", first, true)).toEqual(changed);
  expect(await f.slot.create(f.parent, "Site", next)).toEqual({ ok: false, reason: "untrusted" });
  f.files["_plugins/first/first.js"] = bytes("export default {}");
  await f.save();
  expect(await f.slot.create(f.parent, "Site", next, true)).toEqual(changed);
  expect(readdirSync(f.parent)).toEqual(["demo.zip"]);
});

test("the plugin list must match the folder and the literal configuration", async () => {
  using f = fixture();
  const manifest = withPlugins(f);
  const reject = async (overrides: Record<string, Uint8Array>) => {
    await Bun.write(f.file, packFiles({ ...f.files, ...overrides }));
    expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
  };
  for (const file of ["_plugins/extra/extra.js", "_Plugins/second/extra.js", "_plugins/first/lib.js",
    "_plugins/first/first.js/readme.md", "main.js", "Posts/a.js", "Posts/film.ts", "_logo/other.svg"]) {
    await reject({ [file]: bytes("ignored") });
  }
  await reject({ "_plugins/first/first.js": bytes("") });
  await reject({ "webette.config.ts": bytes(starterConfig(manifest) + "throw new Error()") });
  await reject({ "webette.config.ts": bytes(starterConfig({ ...manifest, plugins: ["second", "first"] })) });
  for (const plugins of [null, [], ["first"], ["../other"], ["first", "first"], ["first", "second", "unknown"]]) {
    await reject({ "_starter/manifest.json": bytes(JSON.stringify({ ...manifest, plugins })) });
  }
  await reject({ "_starter/manifest.json": bytes(JSON.stringify({ ...manifest, format: 1 })) });
  await reject({ "_starter/manifest.json": bytes(JSON.stringify(f.manifest)), "webette.config.ts": bytes(starterConfig(f.manifest)) });
});

test("a repeatable ZIP shows its label and creates a fresh, editable site only once", async () => {
  using f = fixture();
  await f.save();
  expect(packFiles(Object.fromEntries(Object.entries(f.files).reverse()))).toEqual(packFiles(f.files));
  const result = await f.slot.insert(f.file);
  if (!result.ok) throw new Error(result.reason);
  const { token, picture } = result.data;
  expect(picture).toStartWith("data:image/png;base64,");
  expect(result.data.name).toBe("Blog");
  expect(readdirSync(f.parent)).toEqual(["demo.zip"]);
  const folder = join(f.parent, "Mon été");
  expect(await f.slot.create(f.parent, "Mon été", token)).toEqual({ ok: true, data: folder });
  expect(await Bun.file(join(folder, "Posts/Été/01.md")).text()).toBe("Hello!");
  expect(await f.slot.create(f.parent, "Again", token)).toEqual({ ok: false, reason: "changed" });
});

test.skipIf(!Bun.which("unzip"))("extracting with unzip keeps the accents in a site's folder names", async () => {
  using f = fixture();
  await f.save();
  const folder = join(f.parent, "site");
  const result = Bun.spawnSync(["unzip", "-q", f.file, "-d", folder], {
    env: { ...process.env, LC_ALL: "C.UTF-8" },
  });
  expect(result.exitCode).toBe(0);
  expect(await Bun.file(join(folder, "Posts/Été/01.md")).text()).toBe("Hello!");
});

test("incompatible releases, wrong metadata, executable additions, links and ambiguous names are refused", async () => {
  using f = fixture();
  const invalid = { ok: false, reason: "invalid" } as const;
  for (const name of ["../out.md", "/out.md", "a\\b.md", "a/../b.md", "readme.md", "Posts/E\u0301té/01.md",
    "CON.txt", "_public/site.md", ".git/config.md", "_plugins/a.js", "config.ts", "webette.config.ts",
    "_starter/manifest.json", "_starter/label.png"]) {
    await Bun.write(f.file, packFiles({ ...f.files, [name]: bytes("ignored") }));
    expect(await f.slot.insert(f.file), name).toEqual(invalid);
  }
  await Bun.write(f.file, zipSync({ ...f.files, "link.txt": [bytes("README.md"), { os: 3, attrs: 0xa1ff0000 }] }));
  expect(await f.slot.insert(f.file)).toEqual(invalid);
  f.files["_starter/manifest.json"] = bytes(JSON.stringify({ ...f.manifest, webette: "9999.1.0" }));
  await f.save();
  expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "version" });
  delete f.files["README.md"];
  await f.save();
  expect(await f.slot.insert(f.file)).toEqual(invalid);
});

test("discard a previous selection on eject, change on disk, or another insertion", async () => {
  using f = fixture();
  await f.save();
  const result = await f.slot.insert(f.file);
  if (!result.ok) throw new Error(result.reason);
  const install = () => f.slot.create(f.parent, "Site", result.data.token);
  const changed = { ok: false, reason: "changed" } as const;
  f.files["README.md"] = bytes("Edited!");
  await f.save();
  expect(await install()).toEqual(changed);
  const other = await f.slot.insert(f.file);
  if (!other.ok) throw new Error(other.reason);
  expect(await install()).toEqual(changed);
  f.slot.eject();
  expect(await f.slot.create(f.parent, "Site", other.data.token)).toEqual(changed);
  expect(readdirSync(f.parent)).toEqual(["demo.zip"]);
});

test("reject large archives, excess files and oversized labels before extracting", async () => {
  using f = fixture();
  await Bun.write(f.file, new Uint8Array(16 * 1024 * 1024 + 1));
  expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
  await Bun.write(f.file, packFiles({ ...f.files, "_starter/label.png": new Uint8Array(1024 * 1024 + 1) }));
  expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
  for (let i = 0; i < 256; i++) f.files[i + ".txt"] = bytes("small");
  await f.save();
  expect(await f.slot.insert(f.file)).toEqual({ ok: false, reason: "invalid" });
});

test("retry after a name conflict, protect existing files and clean up a partial copy", async () => {
  using f = fixture();
  await f.save();
  const result = await f.slot.insert(f.file);
  if (!result.ok) throw new Error(result.reason);
  const create = (name: string, parent = f.parent) => f.slot.create(parent, name, result.data.token);
  for (const name of ["", "NUL", ".hidden", "../escape", "C:\\bad", "/tmp", "a/b", "sub.", " a"]) {
    expect(await create(name)).toEqual({ ok: false, reason: "name" });
  }
  const folder = join(f.parent, "Existing");
  mkdirSync(folder);
  await Bun.write(join(folder, "README.md"), "mine");
  expect(await create("Existing")).toEqual({ ok: false, reason: "exists" });
  expect(await Bun.file(join(folder, "README.md")).text()).toBe("mine");
  expect(await create("Site", "relative")).toEqual({ ok: false, reason: "write" });
  if (process.platform !== "win32") {
    symlinkSync(folder, join(f.parent, "alias"));
    expect(await create("Site", join(f.parent, "alias"))).toEqual({ ok: false, reason: "write" });
  }
  expect((await create("Free")).ok).toBeTrue();
  f.files["README.md/oops.md"] = bytes("conflict");
  await f.save();
  const bad = await f.slot.insert(f.file);
  if (!bad.ok) throw new Error(bad.reason);
  expect((await f.slot.create(f.parent, "Partial", bad.data.token)).ok).toBeFalse();
  expect(readdirSync(f.parent)).not.toContain("Partial");
});
