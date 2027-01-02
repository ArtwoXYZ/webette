# Sitemap and server

`_public/sitemap.xml` lists the addresses of pages webette reports to search engines.

## Public address

**Settings → Site settings → Site details → Website URL** · `site.url`

After **Save** and **Build**, each `<loc>` should contain a full page URL. A value starting with `/` means the public address is missing.

```xml
<loc>https://example.org/info/hours/</loc>
```

[RSS](/cookbook/offer-an-rss-feed/) uses the same address. Saving the address neither registers a domain nor uploads files.

## Pages and dates

| Content | `sitemap.xml` |
| --- | --- |
| Listed entry or index | Address and last modification date if known |
| `draft.webt`, `unlisted.webt` | Entry excluded |
| Unlisted collection | Collection and entries excluded |
| `ctx.renderPage` | Plugin page omitted from the sitemap |

`lastmod` stays the same for an unchanged page. With the [Entry dates plugin](/features/tags-and-dates/#set-a-date), `updated.webt` takes priority.

## Server files

**Settings → Site settings → Build** · Both options are off by default.

| After **Build** | When to use it |
| --- | --- |
| `_public/.htaccess` | For Apache, if the host allows these directives. This hidden file goes with the site. Check the rules before uploading. |
| `.webette/build/nginx.conf` | An example for the Nginx administrator to adapt to your domain and folder. The sample stays on your computer. |

## Test a 404

Configure the host to serve `404.html` for unknown addresses. Open a missing address, then reload with the browser’s **Network** panel open. Check the first document’s status.

| Status | Meaning |
| --- | --- |
| `404` | The server reports a missing page |
| `200` or redirect | Check the host’s error page rule |

The [`accessForbidden` layout](/reference/template-context/#error-pages) of an unlisted collection can return `200`. Only the server can require authentication or send `403`.
