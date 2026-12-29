# Video

**Name**: Video
**Author**: webette
**Version**: 1.0.0
**License**: Apache-2.0

Choose a frame for your video and show its size and duration before the
reader presses play. Install [FFmpeg](https://ffmpeg.org/download.html)
with [ffprobe](https://ffmpeg.org/ffprobe.html) on the build machine.
Copy this folder into `_plugins`. Add these options to `webette.config.ts`.

```ts
plugins: ["_plugins/video/video.js"],
pluginConfig: { video: { width: 720, second: 1, transcode: false } },
```

The example shows the defaults. The width is the maximum poster width in
pixels. For short clips the plugin picks a frame no later than the midpoint.
Use `transcode: true` to make an additional H.264/AAC MP4 for a browser.
This option requires an [FFmpeg](https://ffmpeg.org/ffmpeg.html) build
with libx264. The original file stays available at `{{route}}`.

```hbs
<video controls preload="metadata" poster="{{content.meta.poster}}">
  {{#if content.meta.mp4}}<source src="{{content.meta.mp4}}" type="video/mp4">{{/if}}
  <source src="{{route}}" type="{{content.meta.mime}}">
</video>
```

The source width, height, duration in seconds (when known) and codec are
in `content.meta`. The plugin processes one file at a time. It keeps
posters, metadata and optional encodes inside the local journal folder
(`.webette/video` by default). Unchanged files skip both programs on the
next build. Delete that cache to regenerate the videos with new tools.
