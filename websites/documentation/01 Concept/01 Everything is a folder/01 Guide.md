# One entry, several blocks

You want a contact page with its own link on the home page, alongside **My collection**. Give it an [entry](/reference/glossary/#entry) of its own, directly in the [site folder](/reference/glossary/#site-folder).

## Create My page

With **Test** running, press **Folder** to open `my-site`. Create a folder called `My page` next to `My collection`.

<figure class="example">
  <div class="files"><b>my-site</b><span class="folder">index</span><span class="folder">My collection</span><span class="folder new">My page</span></div>
  <div class="files"><b>My page</b><span class="new">01 Text.md</span></div>
  <figcaption>Only the content folders are shown. My page and My collection sit side by side. The 01 Text.md block belongs to My page.</figcaption>
</figure>

Inside `My page`, create a text file called `01 Text.md`. Write this sentence and save.

```md
You can reach me at hello@example.org.
```

> [!NOTE]
> `01 Text.txt` works too. By default, webette reads both `.txt` and `.md` files as [Markdown](/reference/glossary/#markdown).

Open the home page in the preview. The menu now includes **My page**. Follow the link to read your sentence. The folder supplied the page title and the file supplied the text.

## Add a block or an entry?

You want to say when you reply. That belongs in the same entry. You could add a sentence to the first file or give it a second **[block](/reference/glossary/#block)**.

Blocks are the parts you put together to make an entry. Add a photo and a recording to your text and you have three blocks in the same entry.

<figure class="example assembly">
  <label><input type="checkbox"> Add a second block to this example</label>
  <div class="files"><b>My page</b><span>01 Text.md</span><span class="extra new">02 More.md</span></div>
  <div class="paper" aria-live="polite"><b>My page</b><small>/my-page/</small><span>You can reach me at hello@example.org.</span><span class="extra">I reply on Wednesdays.</span></div>
  <figcaption>Check the box to add a sentence to the page. The title and address stay the same.</figcaption>
</figure>

To do this on your site, add `02 More.md` in `My page` and write “I reply on Wednesdays.” The `02` places the reply after the first block.

If you want another page at its own address, create another **entry**.

## Two blocks with the same name

Two entries can have a file with the same name. The folder that holds each block tells webette which entry it belongs to.

<figure class="locations">
  <div><span class="folder">My page</span><span>01 Text.md</span><em>Your contact address</em></div>
  <div><span class="folder">My collection</span><span class="folder">01 My entry</span><span>01 Text.md</span><em>The text about seedlings</em></div>
</figure>

In the manual, we sometimes write the first line as `My page/01 Text.md`. This [path](/reference/glossary/#path) starts at the site folder. The `/` separates the folder from the file inside it.

## Text or instructions?

In `01 Text.md`, the number `01` sets the block’s position. The `.md` extension means you can format your text with [Markdown](/features/augmented-markdown/#write-text).

A [.webt file](/reference/webette-files/) can give webette an instruction. For example, `description.webt` supplies an entry summary. If you name it `description.webt.txt`, webette reads it as an additional text block.
