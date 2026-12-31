# Check the sitemap and server

Your site works locally and you know its future domain. Before you upload the files, check an address in `sitemap.xml`. This file lists the site’s pages for search engines.

## Public address

1. Under **Settings → Site settings → Site details**, fill in **Website URL**. Use `https://example.org` for this example. For publication, replace it with your actual domain including `https://`.
2. Press **Save** and then **Build**. Open `_public/sitemap.xml` in a text editor.
3. Look for a published page. For an entry called `My entry` in `My collection`, the `<loc>` element contains the domain followed by the entry’s [route](/reference/glossary/#route).

```xml
<loc>https://example.org/my-collection/my-entry/</loc>
```

If the URL starts directly with `/my-collection/`, the public address is missing. The [RSS feed](/cookbook/offer-an-rss-feed/#prepare-the-site) uses it too. Entering this address in the app does not register a domain or upload files.

## Pages and dates

Check that a published entry is in the sitemap and a [draft or unlisted entry](/features/draft-ignore-and-unlisted/#choose-a-file) is absent. Unlisted pages remain accessible at their URLs.

If you put `unlisted.webt` in **My collection**, look for `/my-collection/my-entry/` in the sitemap too. Both the collection and its entries are omitted. The direct link to the entry still works.

At the collection address, webette writes the [`accessForbidden` layout](/reference/template-context/#error-pages). An “Access denied” message can therefore come with the ordinary HTTP 200 status. The server controls whether to return a 403 status or require authentication.

`lastmod` gives the last known modification date. Unchanged pages retain the date recorded by the last [build](/reference/glossary/#build), including in the hosting copy.

With the dates plugin, [`updated.webt`](/features/tags-and-dates/#set-a-date) takes precedence. If the date is unknown, the sitemap contains only the address.

## Server files

Under **Settings → Site settings → Build**, two options generate files in `_public`. The [hosting copy](/cookbook/publish-a-folder/#prepare-a-copy) excludes both.

| File | When to use it |
| --- | --- |
| `.htaccess` | For Apache, if the host allows these directives. This is a hidden file. Compare the rules with the server’s existing ones before transferring it separately. |
| `nginx.conf` | An example for the Nginx administrator. Set the domain and folder in the server configuration. Keep it outside the public files. |

On managed static hosting, check the host’s own settings for error pages and folder URLs.

## Test a 404

By default, webette builds `404.html` from the [template](/reference/site-configuration/#templates-and-assets) configured for missing pages. Set your host to serve this file for unknown addresses.

After [publishing the site](/cookbook/publish-a-folder/#upload-to-a-web-host), open `/this-page-does-not-exist/` on your domain. You should see the error page and a link back home.

In the browser developer tools, open **Network** and reload this address. Check the first document for HTTP status **404**.

If it returns **200** or redirects to the home page, check the host’s rule for missing pages.
