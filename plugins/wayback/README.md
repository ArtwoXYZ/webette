# Wayback Machine

**Name**: Wayback Machine
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Prepare a list of the site's public pages, request captures after deployment
and give readers another way to look up an external link.

Copy this folder into `_plugins`. Add
`plugins: ["_plugins/wayback/wayback.js"]` to `webette.config.ts` and set
`site.url` to the public address. A normal build writes a local list in
`.webette/plugins/wayback.json` using the sitemap. Nothing leaves the
computer. Inspect that list before submitting anything.

## Archive a deployed version

Internet Archive captures are public and can outlive the original pages.
The service visits the URLs **already online**. Make sure the new version is
live before requesting captures. Only submit pages you intend to archive.

1. Provide your [Internet Archive keys](https://archive.org/account/s3.php)
   as `WEBETTE_WAYBACK_KEY` and `WEBETTE_WAYBACK_SECRET` in the environment.
   Keep the values outside site files.
2. Run a build with `WEBETTE_WAYBACK=submit` for that command only. This
   queues up to ten new or changed pages. Adjust the batch size with
   `pluginConfig: { wayback: { limit: 5 } }`. A queued job is pending.
3. Build with `WEBETTE_WAYBACK=check` to look up pending jobs. The local
   file records confirmed capture links and failures. Repeating a submission
   skips pending jobs and unchanged saved pages. A later submission retries
   failed captures. Keep the receipt file between builds.

The [Save Page Now API](https://docs.google.com/document/d/1Nsv52MvSjbLb2PCpHlat0gkzw0EvtSgpKHu4mk0MnrA/)
runs after a successful local build. A service error leaves the generated
pages on disk. Previews and model exports never contact the service.

## Offer an alternative for a link

Place this next to a link in a template. It opens the archive calendar on
request. The plugin does not test the original address or silently redirect
readers.

```hbs
{{#if (wayback url)}}<a href="{{wayback url}}">Look for an archived copy</a>{{/if}}
```
