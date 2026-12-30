// The console's four MIDI parts stay off the network until the last key.
(() => {
  const keys = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright",
    "arrowleft", "arrowright", "b", "a"];
  const button = document.querySelector(".music-stop");
  const status = document.querySelector(".music-status");
  let step = 0;
  let previous = 0;
  let player;

  function stop() {
    if (!player) return;
    const { audio, source, volume } = player;
    player = undefined;
    button.hidden = true;
    status.textContent = status.dataset.off;
    if (!source || audio.state !== "running") {
      audio.close();
      return;
    }
    // Let the last note fade out before releasing the audio device.
    const now = audio.currentTime;
    volume.gain.setTargetAtTime(0, now, 0.004);
    source.onended = () => audio.close();
    source.stop(now + 0.025);
  }

  async function play() {
    let audio;
    try {
      // Unlock sound inside the key gesture, before waiting for the module.
      audio = new AudioContext();
      player = { audio };
      button.hidden = false;
      const [{ renderMusicLoop }] = await Promise.all([import("./console-theme.js"), audio.resume()]);
      if (player?.audio !== audio) return;
      const buffer = await renderMusicLoop(audio.sampleRate);
      if (player?.audio !== audio) return;
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const volume = audio.createGain();
      volume.gain.value = 0;
      volume.gain.setTargetAtTime(1, audio.currentTime, 0.005);
      source.connect(volume).connect(audio.destination);
      source.start();
      player = { audio, source, volume };
      status.textContent = status.dataset.on;
    } catch {
      if (player?.audio !== audio) return;
      stop();
      status.textContent = status.dataset.error;
    }
  }

  document.addEventListener("keydown", event => {
    if (event.repeat || event.key === "Shift") return;
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey ||
        event.target.isContentEditable || event.target.closest?.("dialog, textarea, select, input:not([type=radio])")) {
      step = 0;
      return;
    }
    if (event.key === "Escape") stop();
    if (event.timeStamp - previous > 3500) step = 0;
    previous = event.timeStamp;
    const key = event.key.toLowerCase();
    if (key !== keys[step]) {
      // Three ups in a row still end with two ups.
      step = key === keys[0] ? (step === 2 ? 2 : 1) : 0;
      return;
    }
    step++;
    if (step === keys.length) {
      step = 0;
      if (player) stop();
      else play();
    }
  });
  button.addEventListener("click", stop);
  window.addEventListener("blur", () => { step = 0; });
  window.addEventListener("pagehide", stop);
})();
