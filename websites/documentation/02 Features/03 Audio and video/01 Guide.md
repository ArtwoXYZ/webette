# Audio and video

An audio or video file inside an entry or index becomes a block. The [theme](/developers/media-in-templates/#add-controls-to-a-theme) supplies the player.

## Position the player

For a player between two passages of text, put each passage in a separate block. With name sorting, `01 Introduction.md`, `02 Interview.mp3` and `03 Transcript.md` appear in that order.

| Block | Recognized extensions |
| --- | --- |
| Audio | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac` |
| Video | `.mp4`, `.mov`, `.webm`, `.m4v`, `.mkv`, `.avi` |

## Find the generated file

By default, webette copies audio to `_public/assets/audio/` and video to `_public/assets/video/`. [Media settings](/reference/media-settings/) control the output folders. The [cartridge format](/reference/cartridge-format/#choose-a-format) limits the extensions a ZIP may contain.

## Missing or silent player

- **No player**. Check the theme’s supported block types and look for the file in `ignore.webt`.
- **Playback fails**. Open the file by itself in the browser. The format or codec may be incompatible.

## Make a video poster

The [Video plugin](https://hub.webette.org/plugins/video/) uses FFmpeg and ffprobe to extract the image displayed before playback. By default it takes a frame one second in, or halfway through a clip shorter than two seconds. The default width limit is 720 pixels.

The theme attaches [posters](/developers/media-in-templates/#show-the-video-poster) and [captions](/developers/media-in-templates/#add-captions-to-a-video) to the player.
