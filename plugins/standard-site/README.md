# Standard.site

**Name**: Standard.site
**Author**: webette
**Version**: 1.1.0
**License**: Apache-2.0

Prepare one [Standard.site document](https://standard.site/docs/lexicons/document)
for each public entry. An ordinary build stays offline. You can inspect the
records before deciding to put them on your AT Protocol account.

Copy this folder into `_plugins` and set your public HTTPS address. For example,

```ts
export default {
  site: { title: "Daybook", url: "https://example.org/" },
  plugins: ["_plugins/standard-site/standard-site.js"],
  pluginConfig: { "standard-site": { collections: ["posts"] } },
};
```

Look at `.webette/plugins/standard-site.json` after a build. With no
collection filter, all public entries are included. Set `includeRoot` to
choose whether to include entries outside collections. Previews and model
exports skip the publishing step.

| Field in the document | Source in webette |
| --- | --- |
| site | Public site URL, or the `at://` URI of an existing publication supplied as `publication` |
| path | Entry route with a leading slash |
| title | `name.webt` or the entry name |
| publishedAt and updatedAt | Build history or dates set with the Entry dates plugin |
| description and tags | `description.webt` and `tag.webt` |
| textContent | The parts of the page marked with `data-webette-text` in the theme |

This plugin reads webette’s public model in memory. You can leave
`site.publicModel` off if visitors do not need a JSON file. To include
the body of a post in the document, mark its content in your entry
layout. Without a marked passage, the document omits `textContent`.

```hbs
<article data-webette-text>{{> blocks}}</article>
```

This first version publishes documents for a website or an existing
[publication](https://standard.site/docs/lexicons/publication). It leaves the
publication itself, its artwork and the author's profile alone. The website
remains the place to see the full layout, images and media.

## Publish from your account

1. Set `did` under `pluginConfig["standard-site"]` to the author's DID.
   Review the generated records. Publishing makes their text public.
2. In your shell environment, set `WEBETTE_STANDARD_PDS` to the HTTPS
   origin of your own Personal Data Server and `WEBETTE_STANDARD_TOKEN`
   to a valid access token for it. Never put the token in the site folder.
3. Build with `WEBETTE_STANDARD_PUBLISH=1` for that command only. The
   plugin verifies the session DID and submits only pending documents.
   It saves each successful result. A conflicting remote edit stops the
   update so you can review it.
4. To [verify document links](https://standard.site/docs/verification), add
   this inside the head of the wrapper, then build normally and deploy.

```hbs
{{#if (standardDocument entry)}}
  <link rel="site.standard.document" href="{{standardDocument entry}}">
{{/if}}
```

Keep the local receipts with the site. They pair each route with a
[record key](https://atproto.com/specs/tid) and its last confirmed version.
Losing them or changing a route can create a second record. Removing a post
locally never deletes an existing record on the account.
