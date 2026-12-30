## Find the switch

In the site folder, open `webette.config.ts` in a text editor. Find this line under `templates.custom.entry`.

```ts
'playground/change-the-layout': 'layout/playground-custom-entry.hbs',
```

Put `//` at the start of that line and save the file. The stamp disappears. Remove the two slashes to bring it back.

## Open the layout

Open `_templates`, then `layout`, then `playground-custom-entry.hbs`. Replace “Made with a custom layout” with “My layout” and save the file. Only the label on this page changes.
