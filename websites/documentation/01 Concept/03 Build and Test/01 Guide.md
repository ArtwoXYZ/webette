# Build and Test

Use **Test** while you write. Use **Build** when you are ready to take a copy of the site elsewhere. Both use the same site folder.

## Test in the browser

1. Open a site folder. Press **Test**, then **Website**.
2. Save an edit. webette rebuilds the preview and refreshes the browser when the update succeeds.
3. Press **Folder** while the preview is running to open the source in your file manager. Press **Test** again to stop the preview.

The command line calls this mode `serve`. It includes drafts by default. It runs on your computer unless you explicitly share it. The preview has a small reload script and a local address. If an edit fails, read **Settings → Activity log**, fix the file and save it again.

## Make the public version

Stop the preview. Press **Build**. The output folder, usually `_public`, contains HTML, styles and media. A normal build leaves out drafts and the reload script. Open the output folder from the confirmation on the screen.

Build once more after any preview before you copy files to a host. The preview and build use the same output folder. Copying a preview can expose a draft.

## Protect your originals

Keep your work outside `_public`. The default build replaces that folder. A file you add directly to it can disappear on the next successful build. Put custom styles in the template’s asset folder and pictures beside your text.

[Publish a folder](/cookbook/publish-a-folder/) explains exactly which files to transfer. **Host** is reserved for publishing from the console. Direct upload is still in development.
