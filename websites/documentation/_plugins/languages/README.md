# Languages

**Name**: Languages
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

## Add a topic

1. Create a numbered folder with a descriptive English name in the
   appropriate collection. Create the same folder under `fr/`. The folder
   name determines the slug for both languages. Use a unique slug across
   the whole manual.
2. In each folder, add the article in `01 Guide.md` with one `#` heading.
   Put a short local title in `name.webt` and what the reader will do or
   find in `description.webt`. Use the same fictional site as the course
   unless you are explaining a specific starter.
3. Put the slug in one group in [contents.js](contents.js). Both
   languages use this order. A course gets numbered lessons and previous
   and next links. Use the guides for a task and the reference for an
   exact option, value or hook. Moving a topic only takes an edit here.
4. Keep `##` and `###` headings in the same order and at the same levels
   in both versions. The switch uses their position to find the translated
   section. Link to the actual heading, for example
   `/developers/plugin/#choose-a-hook`. Check the
   permalink next to the heading after a build.
5. Run `bun run check:sites` and open the new topic on a small screen.

## Update an example

In the developer course, a bold inline code path on its own line, then a
blank line and a fenced code block with a language, means a **whole file**.
The [packager](../../../../scripts/package-manual.ts) reads these files
directly from the lessons. Use ordinary prose to introduce a fragment.
Keep the final newline when copying a file. The console checks the complete
site configuration.

The first two lessons with files supply the content and theme. Packaging
adds the manifest, picture, legal files and guide. The plugin lesson supplies
the extra files and configuration for format 2. Run `bun run package:manual`
from the repository root, then `bun test scripts/documentation.test.ts`.
Refresh the sample label screenshots in `_templates/assets/downloads` if
the article design changes.

## How it works

The helpers `say`, `address`, `home` and `errorPage` select labels, alternate
links and layouts. `manual` derives the directory, current topic, lesson
links and outline from the model. The sidebar, in-page links and courses
are HTML. The language switch links to the matching page without JavaScript.

`onGeneratePages` writes one search index per language. The browser only
requests the current index when someone searches. Add a short alias in
[languages.js](languages.js) for common wording missing from the article.
Search terms stay in the browser.
