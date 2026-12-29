# Names and descriptions

A folder name usually supplies the title. To show a longer title, save one line in `name.webt` inside the entry or collection. You can change the label while keeping the same folder and address.

```text
Posts/01 First light/
├── name.webt
├── description.webt
└── 01 Story.md
```

Try **First light on the river** in `name.webt` and **A walk to the ferry before breakfast.** in `description.webt`. The route stays `/posts/first-light/`.

## Show both in a layout

```hbs
<h1>{{displayName entry}}</h1>
{{#if entry.description}}
  <p>{{entry.description}}</p>
{{/if}}
```

The helper uses the label when supplied and the ordinary name otherwise. A collection uses `{{displayName collection}}`. The description is plain text. A listing can display it underneath the title.

To change the address itself, read [Names and addresses](/reference/names-and-addresses/).
