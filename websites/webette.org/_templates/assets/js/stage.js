// The HTML shows the final desk on its own. Only run the loop while it is in view.
(() => {
  const stage = document.querySelector(".stage");
  if (!stage || !window.IntersectionObserver || !stage.getAnimations) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = stage.querySelector(".stage-surface");
  const button = stage.querySelector(".stage-pause");
  const label = button.querySelector(".visually-hidden");
  const scenes = [
    ["rest", 1500],
    ["drag", 1300],
    ["drop", 700],
    ["magic", 1100],
    ["done", 3600],
    ["fade", 600],
  ];
  let index = 0;
  let remaining = scenes[0][1];
  let deadline = 0;
  let timer;
  let visible = false;
  let paused = false;

  function advance() {
    timer = undefined;
    index = (index + 1) % scenes.length;
    stage.dataset.scene = scenes[index][0];
    remaining = scenes[index][1];
    update();
  }

  function update() {
    const running = visible && !document.hidden && !paused && !motion.matches;
    if (running === (timer !== undefined)) return;

    // Freeze the moving folder and the stars as well as the scene clock.
    for (const animation of desk.getAnimations({ subtree: true })) {
      if (running && animation.playState === "paused") animation.play();
      if (!running && animation.playState === "running") {
        // A pending pause can jump to a different frame on WebKit's next paint.
        const frame = animation.currentTime;
        animation.pause();
        if (frame !== null) animation.currentTime = frame;
      }
    }
    if (running) {
      deadline = performance.now() + remaining;
      timer = setTimeout(advance, remaining);
    } else {
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, deadline - performance.now());
    }
  }

  // Neither switching examples nor switching motion off should play the
  // transition from a half-completed drag.
  function showResult() {
    stage.dataset.scene = "done";
    for (const animation of desk.getAnimations({ subtree: true })) animation.cancel();
  }

  function showPreference() {
    button.hidden = motion.matches;
    paused = false;
    button.dataset.paused = "false";
    label.textContent = button.dataset.pause;
    if (motion.matches) {
      update();
      showResult();
    } else {
      index = 0;
      remaining = scenes[0][1];
      stage.dataset.scene = scenes[0][0];
      update();
    }
  }

  button.addEventListener("click", () => {
    paused = !paused;
    button.dataset.paused = String(paused);
    label.textContent = paused ? button.dataset.play : button.dataset.pause;
    update();
  });

  // WebKit can lose :focus-visible when an arrow moves to the next radio.
  const picker = stage.querySelector(".stage-pick");
  picker.addEventListener("keydown", event => {
    if (event.key.startsWith("Arrow")) picker.dataset.keyboard = "";
  });
  picker.addEventListener("pointerdown", () => delete picker.dataset.keyboard);

  // Show the finished example straight away, even if the loop is paused.
  picker.addEventListener("change", () => {
    clearTimeout(timer);
    timer = undefined;
    index = scenes.findIndex(([name]) => name === "done");
    remaining = scenes[index][1];
    showResult();
    update();
  });

  motion.addEventListener("change", showPreference);
  document.addEventListener("visibilitychange", update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(stage);
  showPreference();
})();
