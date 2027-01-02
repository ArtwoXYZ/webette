# Test, build and publish

**Publish** sends the last build. If you have edited a file since then, press **Build** first to include your changes.

## Which button?

| Button | Result |
| --- | --- |
| **Test** then **Website** | Local preview that updates as you edit. Drafts are visible by default. `_public` stays intact. |
| **Stop** | Ends the preview and makes the build and publishing controls available again. |
| **Build** | Replaces the site files in `_public`. Drafts are excluded. Your live site stays as it was. |
| **Publish** | Compares the last build with the remote site and offers an SFTP transfer. |

## Which files go online?

Upload **the contents of `_public`**. After a build, **Open folder** shows these files. On your host, `index.html` belongs directly in the folder for the domain.

- Check the [public address](/features/sitemap-and-server-settings/#public-address) before building.
- [Unlisted entries](/features/draft-ignore-and-unlisted/) are accessible by their address. The data in [`webette.json`](/reference/model-and-history/#the-public-model) is public if sharing is on.
- Keep the site folder and `.webette` for editing and backups. Changes made inside `_public` will be lost on the next build.

## Manual upload

Back up the remote site before replacing it. In your host’s file manager, upload the files and subfolders inside `_public`. Remove obsolete pages that should no longer be accessible. Uploading new files can leave old pages online.

## Publish via SFTP

The server must be [set up for webette](https://tangled.org/artwo.xyz/webette/blob/main/docs/hosting.md).

1. In **Publish → Publish via SFTP…**, fill in **SSH alias** and **Domain**.
2. Press **Check changes**. Review the destination, additions, changes and deletions.
3. Press **Publish** to confirm.

## Restore the previous version

In **Publish → Previous version…**, review the changes and press **Restore**. This changes the server. Your working files stay on your computer.

If the live page hasn’t changed, see [troubleshooting](/features/troubleshooting/).
