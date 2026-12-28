// Plays the hero scene in a loop: a folder is dragged into Notes, Bebette
// waves her wand, the page appears on the site, then everything new fades
// out before the loop starts again. Each scene is a value of
// `data-scene` on the stage; site.css draws what each one looks like.
(() => {
  const stage = document.querySelector(".stage");
  if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Scene name and how long it stays, in milliseconds.
  const scenes = [
    ["rest", 2000],
    ["drag", 1300],
    ["drop", 700],
    ["magic", 1100],
    ["done", 3600],
    ["fade", 600],
  ];
  const pause = stage.querySelector(".stage-pause");
  let index = 0;
  let timer = null;
  let paused = false;
  let visible = false;

  function play() {
    clearTimeout(timer);
    if (paused || !visible) return;
    timer = setTimeout(() => {
      index = (index + 1) % scenes.length;
      stage.dataset.scene = scenes[index][0];
      play();
    }, scenes[index][1]);
  }

  pause.hidden = false;
  pause.addEventListener("click", () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.querySelector(".visually-hidden").textContent = paused
      ? "Play the animation"
      : "Pause the animation";
    play();
  });

  // No need to animate a scene nobody is looking at.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  }).observe(stage);

  stage.dataset.scene = scenes[index][0];
})();
