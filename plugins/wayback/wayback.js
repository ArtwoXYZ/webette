/** Plan captures locally. Only an explicit command may contact the Internet Archive. */
const endpoint = "https://web.archive.org/save";

function address(value) {
  if (typeof value !== "string" || !URL.canParse(value)) return;
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return;
  return url;
}

async function request(mode, page, headers) {
  const check = mode === "check";
  const response = await fetch(check ? endpoint + "/status/" + encodeURIComponent(page.job) : endpoint, {
    method: check ? "GET" : "POST", headers, redirect: "error", signal: AbortSignal.timeout(20000),
    ...(!check ? { body: new URLSearchParams({ url: page.url }) } : {}),
  });
  if (!response.ok) throw new Error(`The Internet Archive returned HTTP ${response.status} for ${page.url}.`);
  const result = await response.json();
  if (!check) {
    if (typeof result.job_id !== "string" || !result.job_id) throw new Error("Missing archive job identifier.");
    return { status: "pending", job: result.job_id };
  }
  if (result.status === "pending") return { status: "pending" };
  if (result.status === "success" && /^\d{14}$/.test(result.timestamp)) {
    return { status: "saved", archive: `https://web.archive.org/web/${result.timestamp}/${page.url}` };
  }
  return { status: "failed" };
}

export default {
  pluginId: "wayback",

  extendTemplates(hb) {
    hb.registerHelper("wayback", value => {
      const url = address(value);
      return url ? "https://web.archive.org/web/*/" + url.href : "";
    });
  },

  async onBuilt(site, ctx) {
    const base = address(site.site.url);
    if (!base) throw new Error("Set site.url before preparing the archive list.");
    const { limit = 10 } = ctx.thisPluginConfig ?? {};
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Use a Wayback limit between 1 and 100.");
    const previous = await ctx.readState();
    const old = new Map((previous?.pages ?? []).map(page => [page.url, page]));
    const pages = ctx.sitemap.map(({ loc, lastmod }) => {
      const url = address(loc);
      if (url?.origin !== base.origin) throw new Error(`Unexpected URL in the sitemap: ${loc}`);
      const receipt = old.get(loc);
      return receipt && receipt.modified === lastmod ? receipt : { url: loc, modified: lastmod, status: "planned" };
    });
    const save = () => ctx.saveState({ pages });
    await save();

    const mode = process.env.WEBETTE_WAYBACK;
    if (mode !== "submit" && mode !== "check") return;
    if (!base.hostname.includes(".") || /\.(localhost|local|internal|test|invalid)$|^[\d.]+$/i.test(base.hostname)) {
      throw new Error("Use the deployed site address before requesting an archive.");
    }
    const key = process.env.WEBETTE_WAYBACK_KEY;
    const secret = process.env.WEBETTE_WAYBACK_SECRET;
    if (!key || !secret) throw new Error("Set WEBETTE_WAYBACK_KEY and WEBETTE_WAYBACK_SECRET to use the Internet Archive.");
    const headers = { Accept: "application/json", Authorization: `LOW ${key}:${secret}` };
    const selected = pages.filter(page => mode === "check"
      ? page.status === "pending" && page.job
      : page.status === "planned" || page.status === "failed").slice(0, limit);
    let failures = 0;
    for (const [index, page] of selected.entries()) {
      if (index) await Bun.sleep(1000);
      Object.assign(page, await request(mode, page, headers));
      if (page.status === "failed") failures++;
      await save();
    }
    if (failures) throw new Error(`The Internet Archive could not save ${failures} page(s). See the Wayback receipts.`);
  },
};
