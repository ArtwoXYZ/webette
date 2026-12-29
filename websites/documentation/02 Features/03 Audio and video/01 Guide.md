# Audio and video

Save a sound or video file next to the text of an entry. Use a number at the start of its name to place it between two blocks. webette copies the original into the output and gives the block a public route.

## Play it on the page

The standard browser controls let the reader play, pause and adjust the volume. In an entry layout, loop over the blocks.

```hbs
{{#each blocks}}
  {{#if (eq type "audio")}}
    <audio controls preload="metadata" src="{{route}}" aria-label="{{name}}"></audio>
  {{else if (eq type "video")}}
    <video controls preload="metadata" src="{{route}}" aria-label="{{name}}"></video>
  {{/if}}
{{/each}}
```

Include a transcript in a text block and captions for speech in a video. Check playback in the browsers your visitors use. A player can recognise a filename and still lack support for its codec.

## See the details

When available, audio metadata includes duration, title, artist and album. Missing tags do not prevent the original file from being copied.

The optional [Video plugin](/features/plugins/) can make a still image, read dimensions and duration, and generate an MP4 copy. It requires FFmpeg and ffprobe on the machine that builds the site. The plugin keeps the original too.

See [Media settings](/reference/media-settings/) for the supported file extensions and paths.
