import { expect, test } from "bun:test";
import { join } from "node:path";
import { testSite } from "../test-site";

test("the innermost failing template owns the error, with a relative path and a line when available", async () => {
  using site = testSite({
    "_templates/layout/index.hbs": "{{> card}}",
    "_templates/partial/card.hbs": "{{> caption}}",
    "_templates/partial/caption.hbs": "Title\n{{#if}}",
    "_templates/partial/unused.hbs": "{{#if}}",
  });
  const caption = join("_templates", "partial", "caption.hbs");
  await expect(site.build()).rejects.toThrow(caption + ":2 ·");
  site.write(caption, "{{> missing}}");
  await expect(site.build()).rejects.toThrow(caption + " · The partial missing");
  site.write(caption, "Hello");
  await site.build();
  expect(site.read("index.html")).toContain("Hello");
  site.write("_templates/wrapper/wrapper.hbs", "<html>\n<body>\n{{#each notes}}{{/if}}");
  await expect(site.build()).rejects.toThrow(join("_templates", "wrapper", "wrapper.hbs") + ":3 ·");
});
