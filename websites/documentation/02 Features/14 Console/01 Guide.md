# Install and use webette

The **webette console** is the desktop app you use to open, preview, build and publish a site.

## Install Webette Nightly

Open the [Webette Nightly download page](https://github.com/ArtwoXYZ/webette/releases/tag/nightly). Nightly is the test version. In the **Platform** table, choose the file for your computer.

| Computer | Installation |
| --- | --- |
| Mac with Apple silicon | Open the `.dmg`. Drag **Webette Nightly** to **Applications** and open it from there. |
| Windows x64 | Extract the `.zip` archive. Open `Webette Nightly-Setup.exe` from the extracted folder with the other files alongside it. |
| Linux x64 | Unpack the `.tar.gz`, then launch `installer`. Debian and Ubuntu users need the `libwebkit2gtk-4.1-0` and `libayatana-appindicator3-1` packages first. |

Downloads cover the three platforms in the table. There is no separate build for Intel Macs or Windows on Arm.

Mac and Windows may display a warning or block this test build. Check where the file came from and read **Install on your computer** on the download page.

## Turn on the webette console

Open Webette Nightly. If the screen is off, press the red button at the top right. Wait until you see **Folder**. In this example, someone has already opened the `my-site` folder.

![The webette console showing my-site on the screen, Test on the left and Build and Publish on the right.](block: 02 Console.jpg)

The **Folder** button changes while **Test** is running. It opens the site folder on your computer. Press **Stop** to get the menu back and choose another site.

- To switch the menus to English, choose **Réglages → Langue → English**. For French, choose **Settings → Language → Français**. You can set the [site language](/reference/site-settings/#title-and-address) separately.
- **Mute** turns off all sound. To keep sound effects, choose **Settings → Music → No music**.

## Open a site

| What you have | Where to start |
| --- | --- |
| A ZIP from the catalogue | [Insert the cartridge](/concept/learn-more/#insert-the-zip) to create a copy of the site. |
| A webette site on your computer | Choose **Folder → Choose a folder…** and select the folder that contains `webette.config.ts`. |
| A link to a Git repository | [Clone it to your computer](/cookbook/open-from-git/#clone-a-repository) from the **Folder** menu. |

Here from lesson one? [Return to the My site cartridge](/concept/start/#open-the-sample-cartridge). Step 2 has the ZIP.

**Folder → Tutorial** opens a different site, the **Playground**. Press **Test → Website** to try its exercises. Your changes stay in a separate folder for each language when you return.

## Test, build and publish

| Button | What happens |
| --- | --- |
| **Test** | Press **Website** to [preview your changes](/concept/build-and-test/#preview-a-draft). The preview can show drafts and leaves your last build intact. |
| **Build** | webette writes the site files to `_public`, leaving out drafts. Press **Open folder** to see them or [upload them yourself](/cookbook/publish-a-folder/#upload-to-a-web-host). |
| **Publish** | On a server set up for webette, you can [send your last build via SFTP](/cookbook/publish-a-folder/#publish-via-sftp) or restore the previous version. |

While previewing, press **Stop** to use **Build** or **Publish**. If you’ve edited your site since the last build, press **Build** again before uploading it.

## Update the webette console

You can skip Nightly editions. When you check for updates, the webette console offers the latest available edition.

1. Open **Settings → Updates** and select **Check for updates**.
2. If a new edition is available, choose **Download**.
3. Save your work. If the **Test** button says **Stop**, press it to stop the [preview](/reference/glossary/#preview). Return to **Updates** and choose **Restart and install**.

After the restart you’ll see the date and edition number below the screen. Find your site under **Folder → Recent folders**.

> [!WARNING]
> If your previous version used `_public` for **Test**, press **Build** once before uploading any files. The old folder may still contain drafts and the working model.
