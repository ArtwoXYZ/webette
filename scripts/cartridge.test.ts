/** Package, insert and build an author's own theme in each cartridge format. */
import { expect, test } from "bun:test";
import { appendFile, readFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { cartridgeSlot } from "../packages/app/src/shared/cartridge";
import { testSite } from "../packages/engine/src/core/test-site";
import { packCartridge } from "./pack-cartridge";
import { downloads } from "./package-manual";
import { buildClean } from "./site-build";

for (const withPlugin of [false, true]) {
  test("a custom theme survives a round trip in format " + (withPlugin ? 2 : 1), async () => {
    using parent = testSite();
    const slot = cartridgeSlot();
    async function open(path: string, name: string) {
      const result = await slot.insert(path);
      if (!result.ok) throw new Error(result.reason);
      if (withPlugin) {
        expect(result.data.plugins).toEqual(["reading-time"]);
        expect(await slot.create(parent.root, name, result.data.token)).toEqual({ ok: false, reason: "untrusted" });
      }
      const site = await slot.create(parent.root, name, result.data.token, withPlugin);
      if (!site.ok) throw new Error(site.reason);
      return site.data;
    }
    const source = await open(join(downloads, withPlugin ? "my-site-plugin.zip" : "my-site.zip"), "source");
    const config = await readFile(join(source, "webette.config.ts"), "utf8");
    const { site, templates, ...options } = JSON.parse(config.slice("export default ".length, -2));
    const theme = join(source, "_theme");
    await rename(join(source, templates.root), theme);
    await rename(join(theme, templates.assets.dir), join(theme, "static"));
    await rename(join(theme, templates.default.wrapper), join(theme, "shell.hbs"));
    const oldLayout = join(theme, templates.default.layout);
    const layout = "layout/project.hbs";
    const settings = {
      ...options,
      images: { quality: 81, sizes: { small: 340, large: 1200 } },
      pluginConfig: { "reading-time": { speed: 160 } },
      templates: {
        root: "_theme", assets: { dir: "static", publicBase: "/design" },
        default: { ...templates.default, wrapper: "shell.hbs", layout },
      },
      site: { ...site, description: "My project" },
    };
    if (withPlugin) {
      await rename(join(source, "_plugins"), join(source, "_tools"));
      settings.plugins = ["_tools/reading-time/reading-time.js"];
      parent.write("source/_theme/static/show.js", "throw new Error('browser only')");
    }
    const text = "export default " + JSON.stringify(settings) + "\r\n";
    parent.write("source/webette.config.ts", text);
    const zip = join(parent.root, "author.zip");
    await expect(packCartridge(source, zip)).rejects.toThrow("templates.default.layout: _theme/" + layout);
    expect(await Bun.file(zip).exists()).toBeFalse();
    await rename(oldLayout, join(theme, layout));
    await appendFile(join(theme, layout), "<p>My custom layout</p>");
    await packCartridge(source, zip);
    const installed = await open(zip, "installed");
    expect(await readFile(join(installed, "webette.config.ts"), "utf8")).toBe(text);
    const output = await buildClean(installed);
    expect(await Bun.file(join(output, "design/style.css")).exists()).toBeTrue();
    expect(await Bun.file(join(output, "design/show.js")).exists()).toBe(withPlugin);
    const pages = Array.from(new Bun.Glob("*/*/index.html").scanSync(output));
    const html = await Promise.all(pages.map(page => readFile(join(output, page), "utf8")));
    const entries = html.filter(content => content.includes("My custom layout"));
    expect(entries).toHaveLength(1);
    expect(entries[0]!.includes("1 min")).toBe(withPlugin);
  });
}
