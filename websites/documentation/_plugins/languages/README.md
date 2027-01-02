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
2. In each folder, start the entry in `01 Guide.md` with one `#` heading.
   Add numbered Markdown blocks for longer entries.
   Put a short title in `name.webt` and what the reader will do or find
   in `description.webt`. Both appear in the chapter index and search.
3. Put the slug in one group in [directory.js](../../_templates/assets/js/directory.js). Both
   languages use this order for navigation. The two courses have numbered
   lessons. All other topics belong to Content, App, Themes, Plugins
   or Reference. Keep existing folders when regrouping topics so links
   stay valid.
4. Keep `##` and `###` headings in the same order and at the same levels
   in both versions. The switch uses their position to find the translated
   section. Link to the actual heading, for example
   `/developers/plugin/#choose-a-hook`. Check the
   permalink next to the heading after a build.
5. Run `bun run check:sites` and open the new topic on a small screen.

## Choose the format

The two courses build the same example independently. The app course
starts with a cartridge. The developer course starts with an empty folder.
Each lesson can rely on earlier steps in its own course.

Every other topic should answer a question from a reader working on
their own site. Lead with the file, expression or action they need.
Keep related options and defaults together. For a template expression,
name the layout or loop where it works. For Markdown, show the syntax
beside its result. Link to a course for a longer walkthrough.

Test a likely search in both languages. For example, `entry.description`
should show the expression in the results and open the table with the
entry page and loop versions. The search reads expressions from the
examples on the page. Add checks in [check-sites.ts](../../../../scripts/check-sites.ts)
and run code samples in [documentation.test.ts](../../../../scripts/documentation.test.ts).

## Introduce a term

Use the [project vocabulary](../../../../docs/glossary.md). A folder can
represent an entry, and the page that displays it is one possible output.
Call it an article or a project when describing that particular example.

Explain a new term where it first helps the reader. Link that occurrence
to its heading in `03 Reference/14 Glossary` in the reader’s language.
For example, link “entry” to `/reference/glossary/#entry` and “entrée”
to `/fr/reference/glossary/#entree`. The dotted underline marks a
definition. Keep links to tasks and examples next to the relevant step.

In a course, introduce unfamiliar notation before a complete template
with a small expression and its output. Identify what Handlebars provides
and which data or helpers webette supplies. Start a new paragraph when
you move from an instruction to what the reader should see.

## Add a note

Put the marker on its own line. Keep the action in the lesson and the
extra detail close to the step it explains. Use one or two sentences.

```md
> [!NOTE]
> `01 Text.txt` works too. By default, webette reads `.txt` files as Markdown.
```

- `[!NOTE]` explains a useful detail or an alternative.
- `[!CHECK]` helps the reader spot or fix a problem.
- `[!WARNING]` flags a risk such as publishing a draft. State the consequence
  and how to avoid it before the reader takes the action.

Use the same marker in both languages. The manual's `transformBlock` hook
adds the translated label at build time. Links and inline code work as
usual. An unmarked quotation stays a quotation.

## Update an example

In the developer course, a bold inline code path on its own line, then a
blank line and a fenced code block with a language, means a **whole file**.
The [packager](../../../../scripts/package-manual.ts) reads these files
directly from the lessons. Use ordinary prose to introduce a fragment.
For a cartridge, use `export default` followed by a JSON object in
`webette.config.ts`. The webette app checks the declared template paths
without running the file.

The first two lessons with files supply the content and theme. Packaging
adds the manifest, picture, legal files and guide. The plugin lesson supplies
the extra files and configuration for format 2. Run `bun run package:manual`
from the repository root, then `bun test scripts/documentation.test.ts`.
If the sample entry looks different, refresh the two pairs of screenshots
in `_templates/assets/downloads` and rebuild the ZIPs. Capture the basic
theme for `label-en.png` and `label-fr.png`, then the entry with its reading
time for `label-plugin-en.png` and `label-plugin-fr.png`.
The insertion and trust screenshots also show those labels. Capture
them with the new downloads for each language.

## How it works

The languages plugin highlights fenced examples at build time. The
[local Prism module](vendor/prism.js) contains the minified components
from `prismjs@1.30.0` in the order listed in its header. The ES module
export keeps Prism local to this plugin. No browser library or HTTP
request is needed to read the code.

The helpers `say`, `address`, `home` and `errorPage` select labels, alternate
links and layouts. `manual` derives the directory, current topic, lesson
links and outline from the model. The sidebar, in-page links and courses
are HTML. The language switch links to the matching page without JavaScript.

Write ordinary spaces inside French quotation marks and before French
punctuation. The `typography` helper keeps them with the adjacent word in
the rendered page. It leaves code samples alone so readers can copy them.

The theme marks each article with `data-webette-text`. When someone searches,
the browser loads `webette.json` once and searches the current language.
Add common terms that do not appear in the article to the aliases in
[search.js](../../_templates/assets/js/search.js). Queries stay in the browser.
