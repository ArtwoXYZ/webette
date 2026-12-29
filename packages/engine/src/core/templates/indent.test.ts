/** A template can indent its partials without adding spaces to the user's files. */
import { test, expect } from "bun:test";
import { testSite } from "../test-site";

test("nested layouts keep indentation in Markdown code and verbatim text", async () => {
  using site = testSite({
    "_templates/wrapper/wrapper.hbs": [
      "<!doctype html><html><body>", '    {{> (lookup . "layoutName")}}', "</body></html>",
    ].join("\n"),
    "_templates/layout/post.hbs": "<article>\n  {{> prose}}\n</article>",
    "_templates/partial/prose.hbs": [
      "{{#each blocks}}",
      '  {{#if (eq type "markdown")}}{{{content.html}}}{{else}}<pre>{{content.raw}}</pre>{{/if}}',
      "{{/each}}",
    ].join("\n"),
    "Letters/First/01 Example.md": "```py\nif ready:\n    build()\nstop()\n```\n",
    "Letters/First/02 Poem.txt": "First\n  second\nthird",
  });
  site.configure({ markdown: { treatTxtAsMarkdown: false } });
  for (const prettyPrint of [false, true]) {
    if (prettyPrint) {
      site.write("_templates/wrapper/wrapper.hbs", "<html><body>{{{renderLayout layoutName}}}</body></html>");
    }
    await site.build({ prettyPrint });
    const output = site.read("letters/first/index.html");
    expect(output).toContain("if ready:\n    build()\nstop()\n</code>");
    expect(output).toContain("<pre>First\n  second\nthird</pre>");
  }
});
