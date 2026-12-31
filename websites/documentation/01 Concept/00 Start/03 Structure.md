## How webette reads your folders

<dl class="structure">
  <div><dt>My collection</dt><dd>The <strong>collection</strong> holds one folder per entry.</dd></div>
  <div><dt>01 My entry</dt><dd>The <strong>entry</strong> folder holds the files that make up this entry.</dd></div>
  <div><dt>01 Text.md</dt><dd>This file supplies the first <strong>block</strong> of the entry.</dd></div>
</dl>

On the page, the title **My entry** comes from the folder name. The words below it come from `01 Text.md`.

The number `01` sets the order. webette leaves it out of the title.

**My collection** and **My entry** are example names. webette looks inside each folder to work out its role. With the names `Projects` and `01 Posters` you’d still have a collection and an entry.
