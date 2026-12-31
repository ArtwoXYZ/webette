/** Choose the header artwork from _logo without publishing the source folder. */
import { lstat, readdir } from "node:fs/promises";
import { join } from "node:path";

// A newly dropped bitmap takes precedence over the example SVG.
const formats = ["png", "webp", "jpg", "jpeg", "svg"];

export default {
  pluginId: "site-logo",

  async onResolved(model, ctx) {
    if (!ctx.readContent || ctx.modelOnly) return;
    const folder = join(ctx.rootDir, "_logo");
    const dir = await lstat(folder).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (!dir?.isDirectory()) return;

    const files = (await readdir(folder, { withFileTypes: true }))
      .filter(file => file.isFile())
      .map(file => file.name)
      .sort();
    function find(name) {
      for (const ext of formats) {
        const match = files.find(file => file.toLowerCase() === name + "." + ext);
        if (match) return match;
      }
    }

    const logo = find("logo");
    const header = logo || find("symbole");
    const icon = find("icone");
    if (!header && !icon) return;
    const sharp = await ctx.loadSharp?.();
    if (!sharp) return;

    // Publish a small, static PNG, including for vector and animated sources.
    async function prepare(file, role) {
      let png;
      try {
        png = await sharp(join(folder, file), { density: 288, pages: 1 })
          .rotate()
          .resize({ width: role === "logo" ? 1280 : 192, height: 192, fit: "inside", withoutEnlargement: true })
          .png().toBuffer();
      } catch (error) {
        ctx.logger.warn("resolve.image.defaultFailed", { path: "_logo/" + file, error: error.message });
        return;
      }
      const path = "assets/logo/" + role + ".png";
      await ctx.writeOutput(path, png);
      return "/" + path;
    }

    if (header) {
      const url = await prepare(header, logo ? "logo" : "symbole");
      if (url) model.site.headerLogo = { url, alone: Boolean(logo) };
    }
    // Never leave the starter's flower in the tab under someone else's logo.
    const tab = icon && await prepare(icon, "icone");
    if (tab) model.site.tabIcon = tab;
    else if (!logo && model.site.headerLogo) model.site.tabIcon = model.site.headerLogo.url;
  },
};
