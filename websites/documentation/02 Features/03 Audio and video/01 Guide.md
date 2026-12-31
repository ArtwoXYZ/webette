# Add sound or video

A recording and a video are both [blocks](/reference/glossary/#block). Put the audio or video file next to the other blocks in the entry. Your theme needs to include a player for that type of file.

## Position the player

For an interview, you could put an introduction, a recording and a transcript in the same entry.

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Introduction.md</span><span class="new">02 Interview.mp3</span><span>03 Transcript.md</span></div>
  <div class="paper"><b>My entry</b><span>Introducing the guest</span><span class="wave">Audio interview</span><span>Transcript</span></div>
  <figcaption>The number 02 puts the player between the two text blocks.</figcaption>
</figure>

For a filmed interview, replace the recording with `02 Interview.mp4`. Include captions for the dialogue.

## If the player is missing or silent

If you see only the two texts, check whether the theme [displays audio or video blocks](/developers/media-in-templates/#add-controls-to-a-theme).

If the player appears but playback fails, open the file on its own in the same browser to see whether it can play the format.

## Make a video poster

A poster is the picture readers see before they start a video. The [Video plugin](/features/plugins/#catalogue-plugins) can extract this image during the build. The theme can then display it in the player.

[Plugin options and required software](https://tangled.org/artwo.xyz/webette/blob/main/plugins/video/README.md).
