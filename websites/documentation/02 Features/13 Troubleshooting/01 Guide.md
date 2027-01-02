# Troubleshooting

[**Settings → Activity log**](/reference/logging/) · Look for the first error in the latest preview or build.

## The page has not changed

- **Preview** — Choose **Test** then **Website** to open the current address. During a test, **Folder** opens the source files.
- **Build error** — webette keeps the last successful preview. Fix the first error and save the file.

## The port is busy

**Use a free port → Website** applies to this test. For automatic selection every time, [set the port to `0`](/reference/site-settings/#preview).

## A draft is online

1. Check that `draft.webt` sits beside the blocks in the entry. It has no effect in a collection.
2. Press **Build**. The page should disappear from `_public`.
3. Publish again. For a manual upload, remove the old page on the server and check its address.

## A page is missing from the menu

| Check | Effect |
| --- | --- |
| Empty folder or no blocks | No entry |
| `draft.webt` | Entry visible only in previews with drafts enabled |
| `unlisted.webt` in the entry | Page accessible by URL, omitted from automatic lists |
| `unlisted.webt` in the collection | Access denied on the index. Individual entries are still accessible by URL |
| [`navigation.webt`](/reference/navigation-plans/) | The manual list or filters can exclude the link |

[Entry visibility](/features/draft-ignore-and-unlisted/)

## Several entries on one page

A block beside the entry folders turns a collection into a single entry. Move introductory blocks into [`index/`](/features/navigation-and-indexes/) in the collection.

## A template is missing

In [`webette.config.ts`](/reference/site-configuration/#templates-and-assets), resolve the path from `templates.root`. Check spelling, case and the `.hbs` extension. [Console settings](/reference/site-settings/#page-layout) can override this path.

## The plugin does nothing

After **Build**, open `.webette/build/model/site.json`. In the `plugins` list, look for an `id` matching the module’s `pluginId`.

- Missing ID — check [the module path and README](/reference/write-a-plugin/#load-a-plugin).
- ID present — check the [options](/plugins/plugin-settings/) and [hook](/reference/write-a-plugin/#hook-order). **Test** skips `onBuilt`.

## A cartridge is rejected

Insert the original ZIP. An extra folder around its contents can invalidate a cartridge. [ZIP format and limits](/reference/cartridge-format/)

## Cannot publish without a home page

**Publish** checks for `_public/index.html`. In **Site settings → Build**, select [Generate index pages](/reference/site-settings/#build), save and press **Build**.

## My changes are missing from the live site

**Stop → Build → Publish** · Publication uses the last build. If webette rejects it, check the site folder and move any edits made in `_public` back to the sources before building again.

## The published site lost its styles

Open the `href` of `<link rel="stylesheet">` in a browser. For a `404`, check the [asset path](/themes/theme-assets/) and [file location on the server](/cookbook/publishing/#manual-upload).

[Report a problem](/reference/logging/#report-a-problem)
