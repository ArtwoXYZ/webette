# Visual novel

**Name**: Visual novel
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

This plugin and the Game cartridge's templates go together. It reads the
ordered folders under `index` and gives the home page the whole story
as `entry.novel`. The reader runs in the browser. Scenes have no URLs.
Use `plugins: ["_plugins/visual-novel/visual-novel.js"]` in `webette.config.ts`.

## A script in two folders

In `index/01 Station/01 Arrival.txt`, write the following.

```text
@bg #172843
[Ada] Is that your train?
- Get on -> Departures
- Wait for another one -> Station
```

In `index/02 Departures/01 Train.txt`, write these two lines.

```text
The last light in the valley goes out.
@end Home
```

Each non-empty line gives the reader one step. A name in brackets
marks dialogue. Start a comment with `//`. Add another numbered text
file to continue a scene. Keep choices together at the very end.
For a cut without a choice write `-> Departures`. To finish a story
write `@end` and the ending title. A loop needs a way out.

In `index/00 Title.txt` you can set a cover with `@bg` and write the
title, one line per row. Without this file the reader uses the site
title and the first backdrop. For two versions, put a complete set
of folders and a title file in each of `index/en` and `index/fr`.
Translations can have their own scene names.

## Pictures and sound

Organise files in `_media` however you like. Give each picture or video
a distinct name. Sounds can share names with pictures.
Use its name without the extension. Only files used by the story go
online. For example, `@left ada` could use `_media/Cast/ada.webp`.

| Before a line | What happens |
| --- | --- |
| `@bg platform` | Show a picture or loop a muted video behind the characters. |
| `@bg #132740` | Use a flat colour. |
| `@left ada`, `@center ben`, `@right lou` | Show or replace someone in that position. |
| `@left -` or `@clear` | Remove one person or everyone. |
| `@music night` or `@music -` | Loop a track or stop it. Repeat its name in the next scene to keep it playing. |
| `@sound bell` | Play a sound once, when this line appears. |
| `@bounce left right` | Make two characters jump. |
| `@shake screen` | Shake the scene. Both effects work on the screen or on one or more occupied positions. |
| `@full lake \| A town under water.` | Show only the picture or video for one step. Include a text alternative after the bar. This also clears the characters and sets the next backdrop. |

Use JPG, PNG, WebP, AVIF or GIF pictures, MP4 or WebM videos and
MP3, WAV, Ogg, FLAC, M4A or AAC audio. Browser support varies by codec.
Give a video called `lake.webm` a still picture called `lake-poster.webp`
for readers who turn off motion. Backgrounds fill the screen. Keep the
subject near the middle. Transparent portraits leave room for the scenery.

Between `@if Station` and `@endif`, write extra dialogue or narration.
Only readers who visited Station earlier will see it. Keep cues and
choices outside this passage. Going back before Station undoes the visit.

**Test** also includes a map of the choices with source locations.
Check any unattached scenes there before publishing. The map and
locations stay out of the public build. The text of every path ships
with the game, including endings the reader hasn't seen yet.
