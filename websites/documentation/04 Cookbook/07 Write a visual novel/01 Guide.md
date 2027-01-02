# Visual novel cartridge

[Download the cartridge](https://hub.webette.org/starters/game/) · [The Night Line](https://hub.webette.org/assets/game/) · [Insert the ZIP](/concept/learn-more/#insert-the-zip)

## Folders and files

The `visual-novel` plugin reads scenes from blocks on the site index. The entire game runs at the home page URL.

| Location | Role |
| --- | --- |
| `index/fr/`, `index/en/` | One complete script per language with its own scene names |
| `index/en/00 Title.txt` | Optional `@bg` backdrop followed by the title. Defaults to the site title and first backdrop |
| `index/en/01 Platform nine/` | One scene per folder. The first folder starts the game |
| `01 …txt`, `02 …txt` | Text blocks read in numeric order within a scene |
| `_media/` | Images, videos and sounds. Only used media are published |

## Scene syntax

| Line | Effect |
| --- | --- |
| `The bell rings.` | Narration |
| `[Malo] The train is here.` | Dialogue spoken by Malo |
| `// Note` | Ignored comment |
| `-> The board` | Direct jump to a scene by folder name without the number |
| `- Buy a paper -> The kiosk` | Reader choice. Group choices at the end of the scene |
| `@end Front page` | End of the game and ending title |

### Scene and destination

**`index/en/09 The kiosk/01 Paper.txt`**

```scene
@bg quai
@music minuit
@left malo
@sound cloche
[Malo] Have you seen the date on that paper?

It’s tomorrow’s edition. The two of us are on the front page, standing on this very platform.
-> The board
```

Link to this scene among the choices in `index/en/01 Platform nine/02 Midnight.txt`.

```scene
- Buy a paper -> The kiosk
```

### Visit condition

`@if` checks whether the reader visited a scene on the current path. Going back can undo a visit. Only dialogue and narration are allowed between `@if` and `@endif`.

```scene
@if The kiosk
In the picture on the front page, I’m already holding the key.
@endif
```

## Backdrops, characters and sound

Place commands before the line they affect. Omit file extensions. Use distinct names for pictures and videos even across subfolders.

| Command | Effect |
| --- | --- |
| `@bg quai`, `@bg #203144` | Picture, looping muted video or solid color |
| `@left malo`, `@center malo`, `@right ada` | Place a character on the left, in the center or on the right |
| `@left -`, `@clear` | Remove the left character or all characters |
| `@bounce left right`, `@shake screen` | Animate the named positions or the screen |
| `@sound cloche` | Play a sound once |
| `@music minuit`, `@music -` | Start or stop a loop. Repeat its name to keep it playing across scenes |

`@full billet | The ticket is dated tomorrow.` shows the media on its own and clears the characters. Text after `|` describes the media.

[Media formats and plugin commands](https://tangled.org/artwo.xyz/webette/blob/main/starters/game/_plugins/visual-novel/README.md)

## Map and saved games

- **Test → Map** (`M`) — Scenes, file paths and line numbers. Select a scene to replay it.
- **Save and Load** — Saves depend on browser, address, port, site title and language. Renaming a scene may invalidate a save.
- **Settings** — Text size and speed, sound, music and motion. Theme styles live in `_templates/assets/theme.css` and credits in `_templates/assets/labels.js`.

## Build

`index/draft.webt` marks the entire game as a draft. At build time, webette reports unreachable scenes and loops with no exit.

The map and source paths stay on your computer. **The published page contains the entire script**, including undiscovered endings.
