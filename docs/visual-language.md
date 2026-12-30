# The look of webette

The console is an object. Leave its red keys, casing, printed legends and
green LCD in place. When someone opens a menu, let the whole window belong
to that task. The machine is still visible through the grain and the
preview keeps running. See [the console artwork](console-art.md) for
Bebette's poses.

## Three stripes

The stripes come from the console's progress bar. At the top of a pause
menu they mark the change from the machine to its controls. On a site,
put them by the name or the way back home. Once per view is usually
enough. Keep a little space at either end for the slant.

```css
.stripes {
  display: inline-block;
  width: 2em;
  height: 0.9em;
  transform: skew(-23deg);
  background: linear-gradient(90deg, #ff7560 0 27%, transparent 27% 36%,
    #f4cb70 36% 63%, transparent 63% 73%, #bed6ae 73%);
}
```

Keep the order tomato, gold, sage, from left to right. Use a dark field.
The mark can be an empty pseudo-element. It needs no label or animation.
Leave the artwork and the settings of sites made with webette to their
authors.

## Type and colour

- Set short headings and key names in bold Drafting Mono. Use Fira Sans
  Condensed for the console's instructions and values. Keep a comfortable
  reading face and measure for articles and lessons. Ship fonts locally.
- In the pause menus, warm paper (`#f5f2e8`) sits on charcoal (`#1c1d19`).
  Keep texture behind the letters. The small grain repeats every 427 px.
  Use the green desk, serrated edges and changes of scale on webette.org.
  Give the Playground room for its illustrations.
- Pair a sage selection with a dark triangular cursor. The cursor follows
  focus. A check mark shows a saved choice even while the cursor moves.
  Keep a visible focus outline on links. Give errors a short explanation
  and a way back.
- Keep the original Bebette drawings. Shrink or hide decoration before
  shrinking the words. A long path must still identify the right folder.

## Keys

The frame stays fixed. Make the whole frame clickable and let the key
travel into it. The white plastic catches the light along its edges.
The small rubber keys are matte and travel less. On the Playground key,
the lettering and triangle move with the red plastic.

Light the face and the thin front edge from within. The red key warms
on hover or keyboard focus. The green light belongs to a running preview.
Keep the Stop label readable without colour. With reduced motion, keep
the change in light and shadow and leave the keys in place.

## Soft focus

Keep the menu and its type at full resolution. The casing underneath is
drawn at a quarter of its size, blurred by one pixel and scaled back up.
The LCD should stay in place when the menu opens. Pause the lights on the
physical keys and the LCD without restarting a cue that has finished.

Use short gradients for the long shadows around the panel and screen.
The bevels keep their own soft edges. Check the return to the console as
well as movement inside the menu, especially in software rendering.
When the system asks for reduced transparency, use a solid backdrop.

## Before shipping

Try a portrait window, a short landscape window, a phone and a wide desk.
Check both languages, zoom, keyboard navigation and a long folder name.
Leave the return action in reach when a list scrolls. A paused or reduced
motion scene must still show the folder and the page it creates. Keep the
first example usable without sound and understandable without JavaScript.

The two reference styles are the [pause menus](../packages/app/src/web/menus.css)
and [webette.org](../websites/webette.org/_templates/assets/css/site.css).
The [hub](../websites/hub.webette.org/_templates/assets/css/hub.css)
shares the [cartridge shell](../packages/app/src/web/assets/cartridge)
and its sage label with the console. Run `bun run package:hub` after
editing the originals. In the [manual](../websites/documentation/_templates/assets/css/style.css)
sage marks the current topic and the code you can try. Each site can be
built from its own folder, so keep its CSS there.
