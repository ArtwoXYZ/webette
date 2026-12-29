# Publish a folder

A webette site is made of files that a web server can serve directly. You need a host that can serve an `index.html` inside each folder. Use a domain or subdomain of its own. Addresses starting with `/` expect to start at the root.

## Prepare a clean build

1. Check the public URL in **Settings → Site settings → Site details**. Look for test links, personal information and media you want to keep private.
2. Stop **Test**. Press **Build** and wait for confirmation. A preview can contain drafts and a reload script. A model-only export leaves existing pages untouched.
3. Open the output folder. Look for `index.html`, the sections of your site, the assets and `sitemap.xml`. Review the [activity log](/reference/logging/) before continuing.

## Choose the public files

Copy the **contents** of the output folder to a new empty directory for the host. Include the generated HTML, assets, sitemap, public icons and plugin files such as `feed.xml`. Keep the directory structure intact.

Leave `_model` and local working files on your computer. Keep `nginx.conf` out of the public folder. Only use `.htaccess` after checking that its directives suit your Apache host. The site source, settings, templates and logs belong outside the public directory.

## Replace the previous site

Keep a copy of the previous public version. Upload to a separate directory if your host supports switching versions. Replace the old version once the upload is complete. Copying files on top of an existing site can leave deleted pages and media online.

## Check the live result

Open the home page in a private browser window. Follow a link, load an image, refresh the inner page and test a missing address. Ask your host to return the generated `404.html` with status 404 and to disable directory listings. Confirm that draft paths and `/_model/site.json` are unavailable.

See [Sitemap and server settings](/features/sitemap-and-server-settings/) for the files webette can prepare. Direct upload from **Host** is still in development.
