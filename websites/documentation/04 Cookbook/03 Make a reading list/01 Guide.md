# Make a reading list

Use the [Blog starter](/concept/learn-more/) after [writing your first post](/cookbook/write-a-first-post/). This recipe adds a top-level page. The home page stays in place.

## Choose a few destinations

Create `Reading list/01 Links.md` at the top of the site folder. Enter these lines.

```md
- [About this journal](collection: root, entry: About)
- [A morning walk](collection: Posts, entry: First light)
- [Go straight to the pier](collection: Posts, entry: First light#On the pier)
- [All posts](collection: Posts)
```

## Give it a way in

Open `index/01 Introduction.md` and add a blank line followed by this link.

```md
[Three places to start](collection: root, entry: Reading list)
```

## Try each link

Open the home page and follow the new link. The list lives at `/reading-list/`. The third link leads to `/posts/first-light/#on-the-pier`. Add a paragraph above the heading in the post and follow the link again.

A misspelled destination can leave you with an unresolved link. Read the log and compare the title after `#` with the heading in the original file. For a list that grows with the site, use a [navigation plan](/reference/navigation-plans/).
