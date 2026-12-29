# Site configuration

The file `webette.config.ts` lives in the site folder. It exports a single object. webette loads it again at each build. It can execute code, so review any copy you receive with a site or a plugin.

Here is a complete example for a site with a folder called `Posts` and five template files. Adapt the file names to your theme.

```ts
export default {
  site: {
    title: "At the pier",
    lang: "en",
    url: "https://example.org",
    author: "Cam",
  },
  templates: {
    root: "_templates",
    default: {
      wrapper: "wrapper/wrapper.hbs",
      layout: "layout/post.hbs",
      index: "layout/index.hbs",
      notFound: "layout/not-found.hbs",
      accessForbidden: "layout/access-forbidden.hbs",
    },
  },
  sorting: { entries: { type: "updated", order: "desc" } },
  markdown: { externalLinks: false },
  tags: { generatePages: false },
};
```

## Site and collections

The `site` object reaches templates as `site`. webette supplies `My Webette site` and `en` when the title or language is missing. Extra fields are available to templates. Keep passwords and tokens out of these values and the exported model.

`collections` lets you change a section without renaming its folder. Match the folder by its relative `path` or use the path as the key. A custom `name` affects the default slug. For a label alone, use [name.webt](/features/names-and-descriptions/).

```ts
collections: {
  letters: { path: "01 Posts", name: "Letters", slug: "letters" },
},
```

## Order and topics

Use `sorting.type` with `name`, `created` or `updated` and `sorting.order` with `asc` or `desc`. The default is ascending name order, with numeric prefixes first. You can apply an order just to `collections`, `entries` or `blocks`. For imported articles, see [Tags and dates](/features/tags-and-dates/).

Set `tags.generatePages` to `false` to keep tags as metadata. When generating tag pages, `tags.pages` can enable or disable `siteIndex`, `siteTag`, `collectionIndex` and `collectionTag` individually. Match your links to the pages you generate.

## Templates and assets

The paths in `templates.default` start inside `templates.root`. Add `templates.assets` to copy theme files. For example `{ dir: "assets", publicBase: "/assets" }` gives the [asset helper](/reference/template-helpers/) a public base. `templates.custom` selects more specific layouts. See [Template context](/reference/template-context/) and [Change the home page](/cookbook/change-the-home-page/).

## Text and media

- `markdown.treatTxtAsMarkdown` controls how to read `.txt` files.
- `markdown.headingShift` adjusts heading levels. Read the resulting page outline after changing it.
- `markdown.externalLinks` can be `false` to leave external links in the current tab.
- `markdown.remarkPlugins` accepts extra remark plugins for the Markdown pass. Make the packages available to Bun before using them.
- `images`, `audio` and `video` control [media files](/reference/media-settings/).

## Plugins

Choose a folder with `plugins: { dir: "_plugins" }` or list the files explicitly. The keys under `pluginConfig` match plugin IDs. See [Write a plugin](/reference/write-a-plugin/) for working examples.

## If a build stops

An absent config uses defaults. A file that fails to load or lacks a default object stops the build. Fix the file and run the build again. If a valid value seems to have no effect, look for a more specific choice in [Site settings](/reference/site-settings/).
