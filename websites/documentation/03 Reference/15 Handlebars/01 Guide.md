# Read a Handlebars template

How does the folder `01 My entry` become a link on the index of **My collection**? In these examples the site is called **My site**. `01 My entry` is the first folder in `My collection`.

**Handlebars** provides the template language. It can read a value, repeat some HTML and insert another template.

**webette** reads the folders. For each page it prepares the [template data](/reference/template-context/#shared-context), selects a [layout](/reference/glossary/#layout) and adds [helpers](/reference/template-helpers/#names-and-values) such as `displayName` and `eq`.

## `{{ }}` Read a value

In `webette.config.ts`, `site.title` is `"My site"`. The [wrapper](/reference/glossary/#wrapper) uses that title to link back to the home page.

```hbs
<a href="/">{{site.title}}</a>
```

The result is `<a href="/">My site</a>`. webette supplies `site`. The dot and the double braces are part of the [Handlebars syntax](https://handlebarsjs.com/guide/expressions.html#path-expressions).

## Call a helper

Compare these two expressions on the page for **My entry**.

| Expression | Result |
| --- | --- |
| `{{entry.name}}` | The name taken from the folder, **My entry** |
| `{{displayName entry}}` | The title set in `name.webt`, falling back to **My entry** |

In the second line, `displayName` is a [helper](/reference/glossary/#helper), a function webette adds to Handlebars. It takes the `entry` object as its argument.

To see the difference, [give the entry a new title](/features/names-and-descriptions/#change-the-title) with `name.webt`. Only the second expression will show the new title. Remove the `name.webt` you just created to get **My entry** back for the next examples.

## `{{# }}` `{{/ }}` Loop over a list

On the index of **My collection**, webette supplies a list of entries in `entries`. Handlebars provides the [`each` loop](https://handlebarsjs.com/guide/builtin-helpers.html#each).

`{{#each entries}}` opens the loop and `{{/each}}` closes it. The same name, `each`, follows both `#` and `/`. Only the opening expression names the list to loop over.

```hbs
{{#each entries}}
  <a href="{{route}}">{{displayName this}}</a>
{{/each}}
```

Handlebars changes the [context](/reference/glossary/#context) on each pass. Inside this loop, `this` refers to one entry and `route` means `this.route`.

With these folders, the first pass produces `<a href="/my-collection/my-entry/">My entry</a>`.

[Add a second entry](/cookbook/write-a-first-post/#create-a-second-entry) and the same loop will produce two links.

To show the site title inside the loop, use `{{@root.site.title}}`. `@root` refers to the original page context.

## Choose between two cases

The signs `#` and `/` also mark the start and end of a condition. The index layout needs to show a different title depending on the page.

`{{#if collection}}` checks whether webette passed in a collection. The `{{else}}` line separates the two cases. `{{/if}}` ends the condition.

```hbs
{{#if collection}}
  {{displayName collection}}
{{else}}
  {{site.title}}
{{/if}}
```

On `/my-collection/` the first branch shows **My collection**. On the home page Handlebars skips to `{{else}}` and shows **My site**.

[`if`](https://handlebarsjs.com/guide/builtin-helpers.html#if) shows the first branch when the test succeeds. [`unless`](https://handlebarsjs.com/guide/builtin-helpers.html#unless) reverses the test.

## `( )` Pass a result to another helper

The browser tab should show the entry title before the site name, except on the home page.

The first line combines two pieces of syntax. The `#` opens the `unless` block. The parentheses tell Handlebars which expression to evaluate before testing the condition.

```hbs
{{#unless (eq entry.route "/")}}
  {{displayName entry}} ·
{{/unless}}
{{site.title}}
```

Read `(eq entry.route "/")` first. The `eq` helper from webette compares the address of the page with `/`. The parentheses make this call a [Handlebars subexpression](https://handlebarsjs.com/guide/expressions.html#subexpressions).

`unless` receives the result of that comparison.

- On the page for **My entry**, `eq` returns `false`. The tab reads **My entry · My site**.
- On the home page, `eq` returns `true`. Handlebars skips the `unless` block, leaving **My site**.

The wrapper can read `entry.route` even on an index without blocks or an error page. The engine supplies [a name and address](/reference/template-context/#error-pages) in those cases.

## `{{> }}` Insert a partial

A [partial](/reference/glossary/#partial) is a template you can insert into another one.

If you [create `partial/blocks.hbs`](/developers/templates/#create-a-partial) inside the templates folder, webette registers it as `blocks`. Use `{{> blocks}}` to insert it.

Notice what the `>` changes. `{{> blocks}}` calls the template. `{{#each blocks}}` loops over the list of blocks.

### `{{> ( )}}` Select the partial for the page

webette also registers layouts as partials. In the wrapper, `layoutName` gives the name of the layout webette selected for this page.

```hbs
<main>{{> (lookup . "layoutName")}}</main>
```

1. The dot `.` refers to the current context. The [`lookup` helper](https://handlebarsjs.com/guide/builtin-helpers.html#lookup) reads the `layoutName` field from it.
2. On the entry page, the expression in parentheses returns `"entry"`.
3. Handlebars now has the equivalent of `{{> entry}}`. It inserts the rendered contents of `layout/entry.hbs`.

If you [choose another layout](/reference/template-context/#layout-selection), the same wrapper inserts it by the name webette supplies. Handlebars calls this a [dynamic partial](https://handlebarsjs.com/guide/partials.html#dynamic-partials).

## `{{{ }}}` Insert HTML

The Markdown block contains `**three pots**`. webette turns it into `<strong class="webt-md">three pots</strong>` in `content.html`. What will a visitor see for that phrase?

| Inside the loop over blocks | In the browser |
| --- | --- |
| `{{content.html}}` | `<strong class="webt-md">three pots</strong>`, including the tags |
| `{{{content.html}}}` | **three pots** |

Double braces [escape HTML](https://handlebarsjs.com/guide/expressions.html#html-escaping) to display it as text. Triple braces insert it as written. That’s also how `{{{liveReloadScript}}}` inserts a script in the preview.

> [!WARNING]
> HTML can run code in a visitor’s browser. Keep double braces for names and descriptions. Use triple braces only for HTML you trust.

## Further reading

- [Template context](/reference/template-context/#shared-context) tells you where to find `entry`, `entries` and `blocks`.
- [webette helpers](/reference/template-helpers/#names-and-values) let you pick a title, create an image tag and format a date.
- The [official Handlebars guide](https://handlebarsjs.com/guide/) covers the language and its [built-in helpers](https://handlebarsjs.com/guide/builtin-helpers.html).
