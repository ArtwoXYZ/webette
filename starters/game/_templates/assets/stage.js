/** Keep the scenery, cast and music in place across consecutive lines. */
const art = document.querySelector("#art");
const scene = document.querySelector("#scenery");
const places = ["left", "center", "right"];
let music;
const cues = new Set();

function actor(place, src) {
  const box = document.getElementById(place);
  if (!src) return box.replaceChildren();
  if (box.firstChild?.getAttribute("src") === src) return;
  const image = new Image();
  image.src = src;
  image.alt = "";
  box.replaceChildren(image);
}

function picture(bg, moving, failed) {
  scene.style.backgroundColor = bg?.color || "";
  const movie = bg?.video && (moving || !bg.poster);
  const src = movie ? bg.video : bg?.image || bg?.poster;
  if (src && scene.lastChild?.getAttribute("src") === src) return;
  scene.querySelector("video")?.pause();
  if (!src) return scene.replaceChildren();

  const media = document.createElement(movie ? "video" : "img");
  if (movie) {
    media.muted = media.loop = media.playsInline = true;
    if (bg.poster) media.poster = bg.poster;
    media.onerror = () => {
      if (!media.isConnected) return;
      if (bg.poster) picture(bg, false, failed);
      failed("videoError");
    };
  } else media.alt = "";
  // Keep the previous backdrop underneath until its replacement has loaded.
  const reveal = () => {
    if (media !== scene.lastChild) return;
    media.classList.add("ready");
    if (media.previousSibling) {
      const previous = media.previousSibling;
      setTimeout(() => previous.remove(), moving ? 340 : 0);
    }
  };
  if (movie && bg.poster) media.classList.add("ready");
  media.addEventListener(movie ? "loadeddata" : "load", reveal, { once: true });
  media.src = src;
  if (!moving) scene.replaceChildren();
  else if (scene.childNodes.length > 1) scene.firstChild.remove();
  scene.append(media);
}

export function silence() {
  for (const clip of cues) clip.pause();
  cues.clear();
}

function play(clip, failed) {
  clip.play().catch(error => {
    if (error.name !== "AbortError") failed(clip.tagName === "AUDIO" ? "audioError" : "videoError");
  });
}

export function mix(prefs, paused, failed) {
  if (music) {
    music.volume = prefs.music / 100;
    if (document.hidden || prefs.muted || !prefs.music) music.pause();
    else if (music.paused) play(music, failed);
  }
  for (const clip of cues) {
    clip.volume = prefs.effects / 100;
    if (document.hidden || prefs.muted || !prefs.effects) silence();
  }
  const video = scene.querySelector("video:last-child");
  if (video) {
    if (document.hidden || paused || !prefs.motion) video.pause();
    else if (video.paused) play(video, failed);
  }
}

export function draw(frame, prefs, failed, fresh = false) {
  picture(frame.bg, prefs.motion, failed);
  for (const place of places) actor(place, frame[place]);
  art.classList.toggle("pair", Boolean(frame.left && frame.right));
  art.classList.toggle("trio", Boolean(frame.center && (frame.left || frame.right)));
  for (const animation of art.getAnimations({ subtree: true })) {
    if (animation.id === "cue") animation.cancel();
  }
  if (frame.music !== music?.getAttribute("src")) {
    music?.pause();
    music = frame.music ? new Audio(frame.music) : null;
    if (music) music.loop = true;
  }
  mix(prefs, false, failed);
  if (!fresh) return;
  if (!prefs.muted && prefs.effects) {
    for (const src of frame.sounds) {
      const clip = new Audio(src);
      cues.add(clip);
      clip.volume = prefs.effects / 100;
      clip.onended = clip.onerror = () => cues.delete(clip);
      play(clip, failed);
    }
  }
  if (prefs.motion) {
    for (const { target, kind } of frame.effects) {
      const layer = target === "screen" ? art : document.getElementById(target);
      const positions = kind === "shake" ? ["0", "-6px", "6px", "-4px", "4px", "-2px", "0"] :
        ["0", "0 -4%", "0 -5%", "0 -4%", "0", "0 -1%", "0"];
      layer.animate({ translate: positions }, { id: "cue", duration: kind === "shake" ? 280 : 400 });
    }
  }
}
