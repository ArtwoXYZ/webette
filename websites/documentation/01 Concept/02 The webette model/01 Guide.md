# From a folder to HTML

Why does a link say “My article” when the file is called `01 Text.md`? Leave [your first site preview](/developers/first-site/#browse-the-site) open on **Articles**. We’ll change one thing at a time.

## Read the folder structure

Follow the path `Articles/01 My article/01 Text.md` from left to right.

| On disk | What webette sees |
| --- | --- |
| `Articles` | A **collection** groups related pages. Its **index** lists them at `/articles/`. |
| `01 My article` | An **entry** is a page of content. It has a title and an address. |
| `01 Text.md` | A **block** supplies one part of the page. Two files in this entry would give you two blocks on the same page. |

Look for `{{#each entries}}` and `{{#each blocks}}` in [the templates from the first lesson](/developers/first-site/#show-the-list-and-the-article). The first loop makes a link for each entry. The second displays the blocks in a single entry.

## Rename the folder

Rename `Articles/01 My article` to `Articles/01 My new article`. The **Articles** page refreshes. The link now reads **My new article** and leads to `/articles/my-new-article/`. The paragraph about seedlings hasn’t changed.

Return to the list and restore the name `01 My article`. The link goes back to its original address. Follow it.

## Open the page data

At each build, webette describes the site before it produces HTML. This description is the **data model**. Open `_public/_model/entries/articles/my-article.json` in your editor.

| Field | Value and purpose |
| --- | --- |
| `rawName` | `01 My article`, the name on disk |
| `path` | `Articles/01 My article`, where to find the folder within the site |
| `name` | `My article`, the name without the number |
| `slug` | `my-article`, the short identifier of the entry |
| `route` | `/articles/my-article/`, the address to use in links |

The file `_public/_model/site.json` gives you [an overview of the site](/reference/model-and-history/#find-a-page). The files under `entries` describe individual pages. They may reveal local paths. Keep `_model` on your computer.

## Follow a block

In `01 Text.md`, change `**three pots**` to `**four pots**`. Save and compare three places.

1. In the article JSON, `blocks[0].content.raw` includes the asterisks you typed.
2. In `blocks[0].content.html`, the same words appear inside `<strong>` tags. webette converted the Markdown.
3. In `_public/articles/my-article/index.html`, the HTML appears where the `{{#each blocks}}` loop sits in the [article layout](/developers/first-site/#show-the-list-and-the-article).

Change it back to “three pots”. An edit in `_public` would disappear on the next build. Always change the source file.

## Choose where to make a change

| What you want to change | Where to work |
| --- | --- |
| The link in the list | `layout/index.hbs` loops over `entries` and uses `route`. |
| The title while keeping the link | [name.webt](/features/names-and-descriptions/#change-the-title) supplies a value for `displayName`. |
| How a block looks | A [partial](/developers/templates/#create-a-partial) can be shared by layouts. |
| A value computed before rendering | A [plugin hook](/developers/plugin/#choose-a-hook) can add data to an entry. |

Stop the preview with **Ctrl+C** in the terminal. Next, [combine the two rendering loops](/developers/templates/#create-a-partial).
