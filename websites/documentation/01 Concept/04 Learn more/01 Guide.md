# Start with a cartridge

A **[cartridge](/reference/glossary/#cartridge)** is a complete site in a ZIP. It contains files to edit, a [theme](/reference/glossary/#theme) and, depending on the site, plugins and a guide.

Once inserted, you work in your own folder. The same ZIP can start another independent site.

## Choose a cartridge

Each cartridge in the [catalogue](https://hub.webette.org/) gives you a site you can adapt. Think about what an entry represents on your site. Readers browse projects differently from notes or lessons.

| What you want to do | Where to start |
| --- | --- |
| Show projects full screen | [Portfolio](https://hub.webette.org/starters/portfolio/) · [Visit Mica](https://hub.webette.org/assets/portfolio/) and [add your own images](/cookbook/customize-a-portfolio/). |
| Write a branching story | [Visual novel](https://hub.webette.org/starters/game/) · [Play The Night Line](https://hub.webette.org/assets/game/) and [write a scene](/cookbook/write-a-visual-novel/). |
| Publish notes over time | [Blog](https://hub.webette.org/starters/blog/) · A list of posts and one page per post. |
| Combine pictures and short captions | [Image feed](https://hub.webette.org/starters/feed/) · Several posts on one page. |
| Tell a travel story | [Travel journal](https://hub.webette.org/starters/carnet/) · The postcards from the webette demo. |
| Group lessons around a table of contents | [Documentation](https://hub.webette.org/starters/guide/) · A collection for each set of lessons. |

The game supports both languages. Mica and the travel journal have French copy. The blog, image feed and documentation starter have English copy.

Changing the app language leaves the site content in its original language.

## Insert the ZIP

1. Download the ZIP from the cartridge page. Keep the archive intact.
2. In the webette app, choose **Folder → Insert a cartridge…**, select the ZIP and click **Insert**.

Before confirming, check who published the ZIP and where your copy came from. Compare the IDs under **Included plugins** with the author’s list. The webette console shows their names. It doesn’t display their code or guarantee what they do.

To inspect a plugin before deciding, open the ZIP in an archive viewer. Find the plugin folder under `_plugins`. Read its `README.md` and `.js` file as text. A valid header only tells you that webette recognizes the plugin.

> [!WARNING]
> If a cartridge includes [plugins](/reference/glossary/#plugin), webette lists them before creating the site. They can run code on your computer. **Trust** applies to the whole cartridge. If you’re unsure, choose **Eject**.

3. Name your site folder. Click **Choose location…** and select the parent folder.
4. Choose **Test → Website**. You can now compare what you see in the browser with the files you open using **Folder** in the app.

If the author included a guide, open it under **Settings → Site guide**.

To resume your work, choose your site under **Folder → Recent folders**. You only need the ZIP to start a new copy.

If webette refuses to insert the cartridge, see [A cartridge is rejected](/features/troubleshooting/#a-cartridge-is-rejected).
