// Plays the loop on the hero console's screen. Every figure is in the
// markup; a step only decides which ones are lit (`data-on`, a list of
// steps and ranges such as "1,4,6" or "0-3"). Steps switch at once, with
// no fade, the way an LCD game does.
(() => {
  const screen = document.querySelector(".lcd");
  if (!screen) return;

  // How long each step stays on screen, in milliseconds.
  const durations = [2600, 1700, 1500, 2600, 1800, 2200, 1700, 3400];
  const pauseKey = document.querySelector('[data-console="pause"]');
  const nextKey = document.querySelector('[data-console="next"]');
  const figures = [...screen.querySelectorAll("[data-on]")].map((el) => ({
    el,
    steps: parseSteps(el.dataset.on),
  }));

  let step = 3;
  let timer = null;
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function parseSteps(value) {
    const steps = new Set();
    for (const part of value.split(",")) {
      const [from, to = from] = part.split("-").map(Number);
      for (let s = from; s <= to; s += 1) steps.add(s);
    }
    return steps;
  }

  function show(next) {
    step = next % durations.length;
    screen.dataset.step = String(step);
    for (const { el, steps } of figures) el.classList.toggle("on", steps.has(step));
  }

  function schedule() {
    clearTimeout(timer);
    if (paused) return;
    timer = setTimeout(() => {
      show(step + 1);
      schedule();
    }, durations[step]);
  }

  function setPaused(value) {
    paused = value;
    pauseKey.setAttribute("aria-pressed", String(paused));
    pauseKey.querySelector(".visually-hidden").textContent = paused
      ? "Play the animation"
      : "Pause the animation";
    pauseKey.parentElement.querySelector(".pill-label").textContent = paused ? "Play" : "Pause";
    schedule();
  }

  pauseKey.addEventListener("click", () => setPaused(!paused));
  nextKey.addEventListener("click", () => {
    show(step + 1);
    if (!paused) setPaused(true);
  });

  // No need to animate a screen nobody is looking at.
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) schedule();
    else clearTimeout(timer);
  }).observe(screen);

  show(paused ? 3 : 0);
  setPaused(paused);
})();
