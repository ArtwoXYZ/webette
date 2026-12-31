## Open the sample cartridge

For these five lessons, use **My site**. It’s a [cartridge](/reference/glossary/#cartridge), a complete site you can edit. You’ll keep working in the same copy throughout the course.

If you’re new to webette, [install the desktop app](/features/console/#install-webette-nightly) first.

1. Open Webette Nightly. The window looks like a handheld game console. That’s the **webette console**. If the screen is off, press the red button at the top right.
2. Download [My site (ZIP)](/assets/downloads/my-site.zip). In the app, choose **Folder → Insert a cartridge…** and select the ZIP as it is.
3. When you see the **My site** cartridge, press **Insert**.

![The My site cartridge in the webette console. The Insert button is at the bottom right.](block: 02 Insert.jpg)

Name your copy `my-site`, then press **Choose location…**. This is the [site folder](/reference/glossary/#site-folder) where you’ll make all your changes.

> [!NOTE]
> Switching the manual to another language leaves your files as they are. Follow the names in the ZIP you chose. The English ZIP contains `My collection` and the French one `Ma collection`.

## See the site

Press **Test** at the bottom left. When the button says **Stop**, press **Website**. A [preview](/reference/glossary/#preview) opens in your browser. The console preview runs locally. You can try your changes before publishing them.

<figure class="walk visit">
  <ol>
    <li><b>My site</b>Home page<small>Welcome to my site.</small></li>
    <li><b>My collection</b>Collection index<small>One link per entry</small></li>
    <li><b>My entry</b>Entry page<small>The text about seedlings</small></li>
  </ol>
  <figcaption>From the home page, follow “My collection”, then “My entry”.</figcaption>
</figure>

The page that lists the entries is the **collection [index](/reference/glossary/#index)**. The home page plays the same role for the whole site.

## Change a sentence

Follow **My site** to return home. Where does “Welcome to my site.” come from? It’s a text block on the site index.

While **Test** is running, **Folder** opens your site files directly. Press it and open `index`. In a text editor, replace the sentence in `01 Welcome.md` with this one and save.

```md
This year I’m growing tomatoes on my balcony.
```

<figure class="example">
  <div class="files"><b>index</b><span>01 Welcome.md</span></div>
  <div class="paper"><b>My site</b><span>This year I’m growing tomatoes on my balcony.</span><span class="sample-link">My collection</span></div>
  <figcaption>The text of the block has changed. The title and the link to the collection have stayed in place.</figcaption>
</figure>

If the old sentence is still there, see [The page has not changed](/features/troubleshooting/#the-page-has-not-changed).

## Come back tomorrow

**Stop** ends the preview. To pick up where you left off, choose **Folder → Recent folders → my-site**, then **Test**. Each time you insert the ZIP, you get a new copy.
