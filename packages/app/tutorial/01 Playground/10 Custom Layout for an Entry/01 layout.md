## Find the switch

In the site folder, open `webette.config.ts` in a text editor. Find this line under `templates.custom.entry`.

```ts
'playground/custom-layout-for-an-entry': 'layout/playground-custom-entry.hbs',
```

Put `//` at the start of that line and save the file. The stamp disappears. Remove the two slashes to bring it back.

## Open the layout

`_templates/layout/playground-custom-entry.hbs` calls the same article partial as other lessons. It also passes a label. Try changing the words of the label. Only this entry should change.

The same text can take on a different look without touching its folder.
