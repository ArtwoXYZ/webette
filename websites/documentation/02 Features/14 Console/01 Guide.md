# webette console

## Install Webette Nightly

[Download Webette Nightly](https://github.com/ArtwoXYZ/webette/releases/tag/nightly) · Desktop test build

| Computer | Installation |
| --- | --- |
| Mac with Apple silicon | Open the `.dmg`. Drag **Webette Nightly** to **Applications** and open it from there. |
| Windows x64 | Extract the `.zip` archive. Open `Webette Nightly-Setup.exe` from the extracted folder with the other files alongside it. |
| Linux x64 | Unpack the `.tar.gz`, then launch `installer`. Debian and Ubuntu users need the `libwebkit2gtk-4.1-0` and `libayatana-appindicator3-1` packages first. |

If macOS or Windows blocks the app, check the source of the file and read **Install on your computer** on the download page.

## Open a site

If the screen is off, press the red button at the top right. During **Test**, **Folder** opens the current folder on your computer. Press **Stop** to return to the menu.

| Source | Command |
| --- | --- |
| Site on this computer | **Folder → Choose a folder…** · Folder containing `webette.config.ts` |
| Previously opened site | **Folder → Recent folders** |
| [Cartridge ZIP](/concept/learn-more/#insert-the-zip) | Insert the cartridge to create a site |
| [Git repository](/cookbook/open-from-git/) | **Folder → Open from Git…** |
| Playground | **Folder → Tutorial** · Edits persist in a separate folder for each language |

![webette console controls. Test on the left, Build and Publish on the right.](block: 02 Console.jpg)

[Test, build and publish](/cookbook/publishing/) · [Site settings](/reference/site-settings/)

## Language and sound

| Command | Effect |
| --- | --- |
| **Réglages → Langue → English** | English menus. The [site language](/reference/site-settings/#title-and-address) has a separate setting |
| **Mute** | Silences all sounds |
| **Settings → Music → No music** | Keeps sound effects |

## Update the webette console

1. **Settings → Updates → Check for updates**.
2. If an update is available, choose **Download**.
3. Save your work, stop the preview and choose **Restart and install**.

The build date and number appear below the screen.

> [!WARNING]
> If your old version used `_public` for previews, press **Build** before uploading. The old folder may still contain drafts and local data.
