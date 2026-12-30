# Publish a folder

Choose a host that can serve an `index.html` inside each folder. Give the site its own domain or subdomain. Links starting with `/` use that domain as their starting point.

## Prepare a copy for your host

1. Check the public URL in **Settings → Site settings → Site details**. Stop **Test**.
2. Choose **Host → Prepare a copy…**. Select a location outside your site folder.
3. Open the new folder. It holds the pages, pictures, styles, sitemap and any files made for visitors by plugins, such as `feed.xml`. Review them before you send anything. Unlisted pages are still public.
4. Upload the **contents** to a new directory on the host. Keep `index.html` at the top. Switch to that directory once the upload finishes. Keep the previous version in case you need it.

The copy comes from a fresh build. Your preview can include drafts and a reload script. Keep the preview on your computer.

## Publish from the desktop app

If your host supports the [webette SFTP setup](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md), choose **Host → Publish via SFTP…**. Enter the SSH alias and domain your administrator gave you. Choose **Check changes** to see how many files will appear, change or disappear.

Check the domain before choosing **Publish**. The app sends the copy you just reviewed. If you edit a file in the meantime, cancel and check again to include the edit. To go back, choose **Host → Previous version…**, check the changes and select **Restore**.

## If you use the command line

Run a full [build](/reference/command-line/) and copy the public files from `_public` to an empty folder. Leave `_model`, logs, settings and `nginx.conf` on your computer. Only use `.htaccess` after checking your Apache configuration. See [Sitemap and server settings](/features/sitemap-and-server-settings/).

## Check the live result

Open the home page in a private browser window. Follow a link, load an image, refresh the inner page and test a missing address. Ask your host to return the generated `404.html` with status 404 and to disable directory listings. Confirm that draft paths and `/_model/site.json` are unavailable.
