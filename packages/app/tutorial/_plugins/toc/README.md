# Table of contents

**Name**: Table of contents
**Author**: webette
**License**: MIT
**Version**: 1.0.0

An empty `toc.webt` inside an entry adds a linked list of its headings. The example is in `02 Example/02 Travel notes`. The helper uses IDs in the finished HTML so two sections with the same title still work. It ignores code examples.

The site loads this folder with `plugins: { dir: "_plugins" }`. The following settings are optional.

```ts
pluginConfig: {
  toc: { forAllEntries: false, minLevel: 2, maxLevel: 4, loadStyle: true },
},
```

The entry partial includes `{{#if entry.hasToc}}{{> toc}}{{/if}}` and the wrapper puts `{{#if entry.hasToc}}{{{tocStyle}}}{{/if}}` inside the head. Set `loadStyle` to false to supply your own CSS.
