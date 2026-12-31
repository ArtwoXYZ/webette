# Add sound or video

A recording and a video are both [blocks](/reference/glossary/#block). Put the audio or video file next to the other blocks in the entry. Your theme needs to include a player for that type of file.

## Position the player

For an interview, you could put an introduction, a recording and a transcript in the same entry.

<figure class="example">
  <div class="files"><b>01 My entry</b><span>01 Introduction.md</span><span class="new">02 Interview.mp3</span><span>03 Transcript.md</span></div>
  <div class="paper"><b>My entry</b><span>Introducing the guest</span><span class="wave">Audio interview</span><span>Transcript</span></div>
  <figcaption>The number 02 puts the player between the two text blocks.</figcaption>
</figure>

For a filmed interview, replace the recording with `02 Interview.mp4`. The transcript stays below the film. To show captions as the interview plays, the theme needs to [connect a captions track to the player](/developers/media-in-templates/#add-captions-to-a-video).

## Find the generated file

After **Build**, open the output folder. With the default settings, the `assets` folder contains an `audio` folder for recordings or a `video` folder for films.

For the interview in **My entry** under **My collection**, look there for one of these files.

- Audio only → `audio/my-collection/my-entry/interview.mp3`
- Film → `video/my-collection/my-entry/interview.mp4`

To replace the recording, edit the original file in the entry. webette makes a fresh copy on each build.

> [!NOTE]
> You can publish this site with its MP3 or MP4 as usual. Sharing it as a cartridge requires format 2, which also requires a plugin. If the site has no plugins, [share a regular archive of the project](/reference/cartridge-format/#share-a-site-without-plugins).

## If the player is missing or silent

If you see only the two texts, check whether the theme [displays audio or video blocks](/developers/media-in-templates/#add-controls-to-a-theme).

If the player appears but playback fails, open the file on its own in the same browser to see whether it can play the format.

## Make a video poster

A poster is the picture readers see before they start a video. The [Video plugin](/features/plugins/#catalogue-plugins) can extract this image during the build. The theme can then display it in the player.

The plugin needs FFmpeg and ffprobe on the computer that builds the site. By default, it takes a frame one second in, or halfway through a clip shorter than two seconds. The poster is up to 720 pixels wide.

Writing a theme? [Show the poster in the player](/developers/media-in-templates/#show-the-video-poster).
