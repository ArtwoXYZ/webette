# Install and use webette

The **webette console** is the desktop app. Use **Folder** to pick a site to work on and **Test** to preview it in your browser.

**Build** creates the pages on your computer. When you’re ready to [put the site online](/cookbook/publish-a-folder/), choose **Host**. You can prepare a copy for your web host or send the files directly.

## Install Webette Nightly

Open the [Webette Nightly download page](https://github.com/ArtwoXYZ/webette/releases/tag/nightly). Nightly is the test version. In the **Platform** table, choose the file for your computer.

| Computer | Installation |
| --- | --- |
| Mac with Apple silicon | Open the `.dmg`. Drag **Webette Nightly** to **Applications** and open it from there. |
| Windows x64 | Extract the `.zip` archive. Open `Webette Nightly-Setup.exe` from the extracted folder with the other files alongside it. |
| Linux x64 | Unpack the `.tar.gz`, then launch `installer`. Debian and Ubuntu users need the `libwebkit2gtk-4.1-0` and `libayatana-appindicator3-1` packages first. |

Mac and Windows may display a warning or block this test build. Check where the file came from and read **Install on your computer** on the download page.

## Turn on the webette console

Open Webette Nightly. If the screen is off, press the red button at the top right. Wait until you see **Folder**. In this example, someone has already opened the `my-site` folder.

![The app with Folder on the screen, Test at the bottom left and Settings on the right.](block: 02 Console.jpg)

- To switch the menus to English, choose **Réglages → Langue → English**. For French, choose **Settings → Language → Français**. You can set the [site language](/reference/site-settings/#title-and-address) separately.
- **Mute** turns off all sound. To keep sound effects, choose **Settings → Music → No music**.

## Open a site

| What you have | Where to start |
| --- | --- |
| A ZIP from the catalogue | [Insert the cartridge](/concept/learn-more/#insert-the-zip) to create a copy of the site. |
| A webette site on your computer | Choose **Folder → Choose a folder…** and select the folder that contains `webette.config.ts`. |
| A link to a Git repository | [Clone it to your computer](/cookbook/open-from-git/#clone-a-repository) from the **Folder** menu. |

To try the built-in exercises, choose **Folder → Tutorial** then **Test → Website**. The Playground opens in your browser. The English and French exercises each have their own folder.

## Update the webette console

1. Open **Settings → Updates** and select **Check for updates**.
2. If a new edition is available, choose **Download**.
3. Save your work. If the **Test** button says **Stop**, press it to stop the [preview](/reference/glossary/#preview). Return to **Updates** and choose **Restart and install**.

After the restart you’ll see the date and edition number below the screen. Find your site under **Folder → Recent folders**.
