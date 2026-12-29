# Sitemap and server settings

A build creates `sitemap.xml` at the top of the output folder. It lists the public pages and their last change dates. The sitemap leaves out unlisted items and pages excluded from the build.

## Use your own address

Set the public URL of your site in **Settings → Site settings → Site details**. Use the address a reader visits, including `https://`. The next build can write complete addresses in the sitemap. Without a site URL, paths are relative to the site root.

Check the finished file. Look for an entry you recognise and verify that the address belongs to your site. Set the same public address before enabling RSS or planning external publications.

## Check the server files

Under Build settings you can ask for two server files.

- `.htaccess` contains rules for Apache. A host must allow those rules before they take effect.
- `nginx.conf` is an example for the server administrator. It needs the correct server name and root on that machine.

A static host may use neither. Keep the model, logs and server examples off the public server. An unlisted page remains accessible to someone with its link.

## Check missing pages

webette builds `404.html` from the error layout. Ask the host to serve it for missing paths with HTTP status 404. After publishing, try a made-up path, then use a link on the error page to return home.

See [Publish a folder](/cookbook/publish-a-folder/) for the final checks.
