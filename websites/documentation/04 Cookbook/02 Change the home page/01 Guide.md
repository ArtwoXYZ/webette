# Change the home page

In the [Blog starter](/concept/learn-more/), the same layout draws the home page and the list at `/posts/`. You can give the two pages different jobs.

## Change the words first

Open `index/01 Introduction.md` in your site folder. Replace the sample introduction with a sentence in your own words. Try **Test** and check that only the introduction on the home page changes.

## Make a layout

To replace the list of posts on the home page with a single link, create `_templates/layout/home.hbs`. It reuses the `blocks` partial supplied with this starter.

```hbs
<main id="main">
  <header class="intro">
    <h1>{{site.title}}</h1>
    {{> blocks}}
  </header>
  {{#each collections}}
    <p><a href="{{route}}">Read {{displayName this}} →</a></p>
  {{/each}}
</main>
```

## Connect it

In `webette.config.ts`, find `"templates": {` and insert this line immediately below it. Keep the final comma. If you already have a `custom` section, add the new key inside it.

```ts
custom: { index: { root: "layout/home.hbs" } },
```

Reload the home page. Follow **Read Posts**. The full list should appear at `/posts/`. Remove the line you added to go back to the original home page.
