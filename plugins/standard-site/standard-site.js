/** Export Standard.site documents. Remote writes require an explicit, authenticated build. */
const collection = "site.standard.document";
const alphabet = "234567abcdefghijklmnopqrstuvwxyz";

function identifiers() {
  let micros = BigInt(Date.now()) * 1000n;
  const clock = BigInt(Math.floor(Math.random() * 1024));
  return () => {
    let value = (micros++ << 10n) | clock;
    let key = "";
    for (let n = 0; n < 13; n++) {
      key = alphabet[Number(value & 31n)] + key;
      value >>= 5n;
    }
    return key;
  };
}

function checkLength(name, value, max) {
  const segments = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  if (typeof value !== "string" || Buffer.byteLength(value) > max * 10 || [...segments.segment(value)].length > max) {
    throw new Error(`Check the length of ${name}. The limit is ${max} characters.`);
  }
  return value;
}

function plain(node) {
  if (!node) return "";
  if (["text", "code", "inlineCode"].includes(node.type)) return node.value ?? "";
  if (node.type === "break") return "\n";
  if (node.type === "image") return node.alt ?? "";
  if (!node.children) return "";
  return node.children.map(plain).join(["root", "list", "listItem", "blockquote"].includes(node.type) ? "\n" : "");
}

function content(blocks) {
  return blocks.filter(block => !block.skipRender)
    .map(block => block.subBlocks?.length ? content(block.subBlocks) :
      block.type === "text" ? block.content?.raw : plain(block.content?.ast))
    .filter(Boolean).join("\n\n").trim();
}

function documentFor(entry, publication) {
  const tags = [...new Set((entry.tags ?? []).map(tag => tag.replace(/^#+/, "").trim()).filter(Boolean))];
  const textContent = content(entry.blocks);
  const record = {
    $type: collection, site: publication, path: entry.route,
    title: checkLength(entry.route, entry.displayName || entry.name, 500),
    publishedAt: entry.createdAt,
    ...(entry.updatedAt && entry.updatedAt !== entry.createdAt ? { updatedAt: entry.updatedAt } : {}),
    ...(entry.description ? { description: checkLength("description", entry.description, 3000) } : {}),
    ...(textContent ? { textContent } : {}),
    ...(tags.length ? { tags: tags.map(tag => checkLength("tag", tag, 128)) } : {}),
  };
  if (Buffer.byteLength(JSON.stringify(record)) > 900000) throw new Error(`The document at ${entry.route} is too large.`);
  return record;
}

async function publish(plan, save) {
  // The host and the session both come from the person publishing, never from site content.
  const address = process.env.WEBETTE_STANDARD_PDS;
  const token = process.env.WEBETTE_STANDARD_TOKEN;
  const pds = URL.canParse(address) ? new URL(address) : null;
  if (!plan.did || !pds || pds.protocol !== "https:" || pds.username || pds.password ||
      pds.pathname !== "/" || pds.search || pds.hash || !token) {
    throw new Error("Set the author's DID, WEBETTE_STANDARD_PDS and WEBETTE_STANDARD_TOKEN before publishing.");
  }
  async function call(method, body) {
    const response = await fetch(pds.origin + "/xrpc/" + method, {
      method: body ? "POST" : "GET",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      redirect: "error", signal: AbortSignal.timeout(20000),
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new Error(`${method} failed (HTTP ${response.status}). Check the session and the remote version.`);
    return response.json();
  }

  const session = await call("com.atproto.server.getSession");
  if (session.did !== plan.did) throw new Error("The current AT Protocol session belongs to another author.");
  for (const document of plan.documents) {
    if (!document.pending) continue;
    const { rkey, record, cid } = document;
    const result = await call("com.atproto.repo.putRecord", {
      repo: plan.did, collection, rkey, record, swapRecord: cid ?? null,
    });
    if (result.uri !== `at://${plan.did}/${collection}/${rkey}` || !result.cid) {
      throw new Error("The server returned an unexpected document identifier.");
    }
    Object.assign(document, { cid: result.cid, uri: result.uri, pending: false });
    await save();
  }
}

export default {
  pluginId: "standard-site",

  async extendTemplates(hb, ctx) {
    const state = await ctx.readState();
    const publication = ctx.thisPluginConfig?.publication ?? ctx.siteConfig?.url?.replace(/\/+$/, "");
    const docs = state?.publication === publication && state?.did === ctx.thisPluginConfig?.did
      ? state?.documents ?? [] : [];
    const urls = new Map(docs.filter(item => item.uri).map(item => [item.record.path, item.uri]));
    hb.registerHelper("standardDocument", entry => urls.get(entry?.route) ?? "");
  },

  async onBuilt(model, ctx) {
    const { url } = model.site;
    const { did, publication, collections, includeRoot = !collections } = ctx.thisPluginConfig ?? {};
    const base = URL.canParse(url) ? new URL(url) : null;
    if (!base || base.protocol !== "https:" || base.username || base.password || base.search || base.hash) {
      throw new Error("Set site.url to the HTTPS address of the published site.");
    }
    if (did !== undefined && !/^did:[a-z]+:[A-Za-z0-9._:%-]+$/.test(did)) throw new Error("Check the author's DID.");
    if (publication !== undefined && !/^at:\/\/did:[a-z]+:[A-Za-z0-9._:%-]+\/site\.standard\.publication\/[234567a-j][2-7a-z]{12}$/.test(publication)) {
      throw new Error("Use the at:// URI of an existing site.standard.publication.");
    }
    if ((collections !== undefined && (!Array.isArray(collections) || !collections.every(slug => typeof slug === "string" && slug))) ||
        typeof includeRoot !== "boolean") throw new Error("Check collections and includeRoot in the Standard.site settings.");
    const siteUrl = base.href.replace(/\/+$/, "");
    const previous = await ctx.readState();
    const identity = publication ?? siteUrl;
    const receipts = previous?.inactive ?? [];
    if ((receipts.length || previous?.documents?.some(item => item.cid)) &&
        (previous.did !== did || previous.publication !== identity)) {
      throw new Error("The author or publication changed. Check the saved Standard.site receipts first.");
    }
    const prior = new Map(receipts.map(item => [item.path, item]));
    for (const item of previous?.documents ?? []) prior.set(item.record.path, item);
    const entries = (model.collections ?? []).filter(c => !c.isUnlisted && (!collections || collections.includes(c.slug)))
      .flatMap(c => c.entries);
    if (includeRoot) entries.push(...(model.rootEntries ?? []));
    const visible = new Set(ctx.sitemap.map(page => page.loc));
    const nextId = identifiers();
    const documents = entries
      .filter(e => !e.isDraft && !e.isUnlisted && !e.isIndex && visible.has(siteUrl + e.route))
      .map(entry => {
        const old = prior.get(entry.route);
        prior.delete(entry.route);
        const record = documentFor(entry, identity);
        return {
          rkey: old?.rkey ?? nextId(), record,
          pending: !old?.cid || old.pending || JSON.stringify(record) !== JSON.stringify(old.record),
          ...(old?.cid ? { uri: old.uri, cid: old.cid } : {}),
        };
      });
    // Keep confirmed identifiers if a post becomes a draft or is taken down.
    // Drop its text and do not send a remote deletion.
    const inactive = [...prior].filter(([, item]) => item.cid).map(([path, { rkey, uri, cid }]) =>
      ({ path, rkey, uri, cid }));
    const plan = { did, publication: identity, documents, inactive };
    const save = () => ctx.saveState(plan);
    await save();
    if (process.env.WEBETTE_STANDARD_PUBLISH === "1" && documents.some(item => item.pending)) {
      await publish(plan, save);
    }
  },
};
