/** Exercise the publishing adapters against local responses only. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { readFileSync, rmSync } from "node:fs";
import { testSite } from "../packages/engine/src/core/test-site";

const plugin = (name: string) => join(import.meta.dir, name, name + ".js");
const site = { title: "Daybook", url: "https://example.org/" };
const now = new Date("2026-02-14T11:00:00Z");
const fixtures = {
  "Posts/One/start.md": "# Hello\n\nRead me.",
  "Posts/Hidden/start.md": "Unlisted", "Posts/Hidden/unlisted.webt": "",
  "Posts/Soon/start.md": "Later", "Posts/Soon/draft.webt": "",
  "Private/Secret/start.md": "Sensitive", "Private/unlisted.webt": "",
};

function offline(variables: Record<string, string>, respond: (request: Request) => Response) {
  const before = new Map(Object.keys(variables).map(key => [key, process.env[key]]));
  Object.assign(process.env, variables);
  const original = globalThis.fetch;
  globalThis.fetch = (async (input, init) => {
    const request = input instanceof Request ? new Request(input, init) : new Request(input.toString(), init);
    return respond(request);
  }) as typeof fetch;
  return {
    [Symbol.dispose]() {
      globalThis.fetch = original;
      for (const [key, value] of before) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    },
  };
}

test("Wayback separates planning, queuing and confirmation and offers an archive link", async () => {
  using blog = testSite({
    ...fixtures,
    "_templates/layout/post.hbs": '{{wayback "https://example.org/source"}} {{wayback "javascript:alert(1)"}}',
  });
  blog.configure({ site, plugins: [plugin("wayback")], pluginConfig: { wayback: { limit: 1 } } });
  const calls: Request[] = [];
  using mock = offline({ WEBETTE_WAYBACK: "", WEBETTE_WAYBACK_KEY: "sample", WEBETTE_WAYBACK_SECRET: "test-secret" }, req => {
    calls.push(req);
    return Response.json(req.method === "POST" ? { job_id: "job1" } : { status: "success", timestamp: "20260214120000" });
  });
  const state = () => JSON.parse(readFileSync(join(blog.root, ".webette/plugins/wayback.json"), "utf8"));
  await blog.build({ now });
  expect(calls).toHaveLength(0);
  expect(state().pages.map((p: any) => p.url)).toEqual([site.url, site.url + "posts/", site.url + "posts/one/"]);
  expect(blog.read("posts/one/index.html")).toContain("https://web.archive.org/web/*/https://example.org/source");
  expect(blog.read("posts/one/index.html")).not.toContain("javascript");
  process.env.WEBETTE_WAYBACK = "submit";
  await using preview = await blog.preview({ now });
  await preview.render();
  await blog.build({ now, exportModel: { only: true } });
  expect(calls).toHaveLength(0);
  await blog.build({ now });
  expect(state().pages[0].status).toBe("pending");
  expect(calls[0]!.url).toBe("https://web.archive.org/save");
  expect(calls[0]!.headers.get("Authorization")).toBe("LOW sample:test-secret");
  expect(new URLSearchParams(await calls[0]!.text()).get("url")).toBe(site.url);
  process.env.WEBETTE_WAYBACK = "check";
  await blog.build({ now });
  expect(calls[1]!.url).toBe("https://web.archive.org/save/status/job1");
  expect(state().pages[0].archive).toBe("https://web.archive.org/web/20260214120000/https://example.org/");
  expect(JSON.stringify(state())).not.toContain("test-secret");
  await blog.build({ now });
  expect(calls).toHaveLength(2);
}, 20000);

test("Wayback refuses a local target or missing keys and preserves a completed build on a rate limit", async () => {
  using blog = testSite(fixtures);
  const plugins = [plugin("wayback")];
  const calls: Request[] = [];
  using mock = offline({ WEBETTE_WAYBACK: "submit", WEBETTE_WAYBACK_KEY: "", WEBETTE_WAYBACK_SECRET: "" }, request => {
    calls.push(request);
    return new Response(null, { status: 429 });
  });
  blog.configure({ site: { ...site, url: "http://localhost:4130" }, plugins });
  await expect(blog.build({ now })).rejects.toThrow("deployed site address");
  blog.configure({ site, plugins });
  await expect(blog.build({ now })).rejects.toThrow("WEBETTE_WAYBACK_KEY");
  expect(calls).toHaveLength(0);
  process.env.WEBETTE_WAYBACK_KEY = "test";
  process.env.WEBETTE_WAYBACK_SECRET = "test";
  await expect(blog.build({ now })).rejects.toThrow("429");
  expect(calls).toHaveLength(1);
  expect(blog.exists("posts/one/index.html")).toBeTrue();
}, 20000);

const did = "did:plc:abcdefghijklmnopqrstuvwx";
const service = { WEBETTE_STANDARD_PUBLISH: "", WEBETTE_STANDARD_PDS: "https://pds.example.org", WEBETTE_STANDARD_TOKEN: "sample-secret" };

test("Standard.site exports public documents offline, links confirmed records and guards remote edits", async () => {
  using blog = testSite({
    ...fixtures, "Posts/One/created.webt": "2022-10-10",
    "Posts/One/tag.webt": "#City\nSea", "Posts/One/description.webt": "Letter from the sea.",
    "Posts/One/ignore.webt": "hidden.md", "Posts/One/hidden.md": "Do not include",
    "_templates/layout/post.hbs": '<link rel="site.standard.document" href="{{standardDocument entry}}">' +
      '<article data-webette-text>{{#each blocks}}{{{content.html}}}{{/each}}</article><div>Not in the article</div>',
    "Misc/Sky/start.md": "Elsewhere", "About/start.md": "Root page",
  });
  const pluginConfig = { "standard-site": { did, collections: ["posts"] } };
  blog.configure({ site, plugins: [plugin("entry-dates"), plugin("standard-site")], pluginConfig, tags: { generatePages: false } });
  const requests: Request[] = [];
  let rkey: string;
  using mock = offline(service, req => {
    requests.push(req);
    return Response.json(req.method === "GET" ? { did } : { uri: `at://${did}/site.standard.document/${rkey}`, cid: "receipt-1" });
  });
  const state = () => JSON.parse(readFileSync(join(blog.root, ".webette/plugins/standard-site.json"), "utf8"));
  await blog.build({ now });
  expect(requests).toHaveLength(0);
  expect(state().documents).toHaveLength(1);
  const post = state().documents[0];
  expect(blog.exists("webette.json")).toBeFalse();
  rkey = post.rkey;
  expect(rkey).toMatch(/^[234567a-j][2-7a-z]{12}$/);
  expect(post.record).toEqual({
    $type: "site.standard.document", site: "https://example.org", path: "/posts/one/",
    title: "One", textContent: "Hello\nRead me.", description: "Letter from the sea.",
    tags: ["City", "Sea"], publishedAt: "2022-10-10T00:00:00.000Z", updatedAt: now.toISOString(),
  });
  process.env.WEBETTE_STANDARD_PUBLISH = "1";
  await using preview = await blog.preview({ now });
  await preview.render();
  expect(requests).toHaveLength(0);
  await blog.build({ now });
  expect(requests).toHaveLength(2);
  expect(requests[0]!.url).toBe("https://pds.example.org/xrpc/com.atproto.server.getSession");
  expect(requests[1]!.url).toBe("https://pds.example.org/xrpc/com.atproto.repo.putRecord");
  expect(requests[1]!.headers.get("Authorization")).toBe("Bearer sample-secret");
  expect(await requests[1]!.json()).toEqual({ repo: did, collection: "site.standard.document", rkey, record: post.record, swapRecord: null });
  await blog.build({ now });
  expect(requests).toHaveLength(2);
  expect(blog.read("posts/one/index.html")).toContain(`at://${did}/site.standard.document/${rkey}`);
  expect(JSON.stringify(state())).not.toContain("sample-secret");
  expect(blog.readModel("site.json")).not.toContain("sample-secret");
  blog.write("Posts/One/start.md", "Another post");
  await blog.build({ now });
  expect(await requests[3]!.json()).toMatchObject({ rkey, swapRecord: "receipt-1", record: { textContent: "Another post" } });
  blog.write("Posts/One/draft.webt", "");
  await blog.build({ now });
  expect(state().documents).toHaveLength(0);
  expect(state().inactive[0].rkey).toBe(rkey);
  expect(JSON.stringify(state())).not.toContain("Another post");
  expect(requests).toHaveLength(4);
  rmSync(join(blog.root, "Posts/One/draft.webt"));
  await blog.build({ now });
  expect(await requests[5]!.json()).toMatchObject({ rkey, swapRecord: "receipt-1" });
}, 25000);

test("Standard.site omits unmarked text even when the site shares its public model", async () => {
  using blog = testSite(fixtures);
  blog.configure({ site: { ...site, publicModel: true }, plugins: [plugin("standard-site")] });
  using mock = offline({ WEBETTE_STANDARD_PUBLISH: "" }, () => { throw new Error("Offline"); });
  await blog.build({ now });
  const saved = readFileSync(join(blog.root, ".webette/plugins/standard-site.json"), "utf8");
  expect(JSON.parse(saved).documents[0].record).not.toHaveProperty("textContent");
  expect(saved).not.toMatch(/Read me|Unlisted|Sensitive/);
  expect(blog.read("webette.json")).not.toMatch(/Read me|Unlisted|Sensitive/);
});

test("Standard.site refuses to publish from the wrong account and never follows a redirect", async () => {
  using blog = testSite(fixtures);
  const publication = `at://${did}/site.standard.publication/3jzfcijpj2z2a`;
  blog.configure({ site, plugins: [plugin("standard-site")], pluginConfig: { "standard-site": { did, publication } } });
  const calls: Request[] = [];
  using mock = offline({ ...service, WEBETTE_STANDARD_PUBLISH: "1" }, req => {
    calls.push(req);
    return Response.json({ did: "did:plc:other" });
  });
  await expect(blog.build({ now })).rejects.toThrow("another author");
  expect(calls.map(r => [r.method, r.redirect])).toEqual([["GET", "error"]]);
  const state = JSON.parse(readFileSync(join(blog.root, ".webette/plugins/standard-site.json"), "utf8"));
  expect(state.documents[0].record.site).toBe(publication);
  expect(state.documents[0].pending).toBeTrue();
});
