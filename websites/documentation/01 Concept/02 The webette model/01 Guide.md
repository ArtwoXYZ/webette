# The webette model

The model is webette’s description of your folder. A template reads it to decide what to put on a page. A plugin can read it to make something else, such as a feed.

## From disk to a link

A folder called `Posts/01 First light` can have all of these names.

| Field | Example |
| --- | --- |
| `rawName` | `01 First light` |
| `name` | First light |
| `path` | `Posts/01 First light` |
| `slug` | `first-light` |
| `route` | `/posts/first-light/` |

The path locates the folder on your computer. The route is the address a visitor follows. The slug is a short identifier derived from the name. Use the full route for links.

## Find your content

The site holds settings, collections, entries outside collections and custom indexes. Each entry has ordered blocks. A block records its type, path and the content the engine has read. A picture can carry its dimensions. A Markdown block has text and rendered HTML.

The tree in `structure` describes the scan. The lists in `collections` and `rootEntries` make the same content easy to use in templates. A page template can read `entry`, `blocks` and, when there is one, `collection`. The current model is available as `model`.

## Inspect a build

Open `_public/_model/site.json` in a text editor. Find the route of a page you recognise. Look under `_model/entries` for the file with its blocks. Entries outside collections are in `_model/root-entries`. Custom index content is under `_model/indexes`.

The export holds local information, including paths and the history used to keep dates stable. Leave it on your computer. Edit the source folder to change a page. webette replaces the export on the next build.

Read [Model and history](/reference/model-and-history/) for the fields and their uses.
