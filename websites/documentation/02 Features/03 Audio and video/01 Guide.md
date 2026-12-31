# Add sound or video

In [My site](/concept/start/#open-the-sample-cartridge), open `My collection/01 My entry`. Drop in an MP3 recording or an MP4 video. The sample theme already supports both.

## Position the player

To alternate an introduction, player and transcript, number the three files in that order. For video, replace `02 My recording.mp3` with `02 My video.mp4`.

```text
01 Text.md
02 My recording.mp3
03 Transcript.md
```

Under **Test → Website → My collection → My entry**, start playback and skip to the middle.

Include a transcript for speech and captions for dialogue. Test the file in the browsers your visitors use.

## Add controls to a theme

If your own [layout](/reference/glossary/#layout) shows no player, find its loop over `blocks`. Here’s a complete loop limited to audio and video. If you have the [loop from the course](/developers/templates/#create-a-partial), keep it as it is.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

The `route` field gives the address of the public copy.

See [audio settings](/reference/media-settings/#audio) or [video settings](/reference/media-settings/#video) to locate the file. If you can see the player but playback won’t start, open that file in the browser to check that it can decode it.

## Make a video poster

The [Video plugin](/features/plugins/#catalogue-plugins) can extract a poster, read duration and dimensions and produce an MP4 version. It uses FFmpeg and ffprobe on the build computer. [See the plugin options](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md).
