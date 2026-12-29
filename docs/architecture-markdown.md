# Markdown processing

Start with [Augmented Markdown](../websites/documentation/02%20Features/01%20Augmented%20Markdown/01%20Guide.md) for examples and [Site configuration](../websites/documentation/03%20Reference/04%20Site%20configuration/01%20Guide.md) for settings. The implementation is in [the Markdown processor](../packages/engine/src/core/block-types/markdown/processor.ts) and [the final page pass](../packages/engine/src/core/postprocess/markdown.ts).

## Parse a block

The scanner recognises `.md`, `.markdown` and `.mdown`. It also recognises `.txt` unless `markdown.treatTxtAsMarkdown` is false. The processor prepares webette's internal references, parses Markdown with remark and GitHub Flavored Markdown, and runs configured remark plugins. These operate on Markdown syntax trees. A webette plugin operates on the wider site model and can inspect the tree on a Markdown block.

## Resolve the page

Once the content and plugin transforms are available, the final pass resolves internal links and images against the site model. It records inline image use so a layout can avoid rendering that image twice. The resolver shares heading identifiers and footnote numbering across the blocks on a page. Keep them in reading order. An asynchronous media read must never decide which heading gets a suffix.

## Render HTML

The processor converts the transformed tree with remark-rehype, optionally decorates external links, assigns heading IDs, adds the `webt-md` CSS class and serializes the result. It does not run the remark plugins again to produce the final HTML. Only use trusted input. Raw HTML can reach the page.

Use `bun test packages/engine/src/core/postprocess` for regression coverage and `bun test scripts/documentation.test.ts` for examples built with real layouts.
