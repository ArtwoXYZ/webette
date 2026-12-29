// Three local examples. The drawings are already complete when scripts are off.
(() => {
  const order = document.querySelector(".how--order");
  const rename = document.querySelector(".how--rename");
  const draft = document.querySelector(".how--draft");
  if (!order || !rename || !draft) return;

  function swapLabel(element) {
    const previous = element.textContent;
    element.textContent = element.dataset.alt;
    element.dataset.alt = previous;
  }

  order.querySelector("button").addEventListener("click", event => {
    for (const selector of [".mini-row span", ".mini-nav span:not(.site-avatar)"]) {
      const [first, second] = order.querySelectorAll(selector);
      const previous = first.textContent;
      first.textContent = second.textContent;
      second.textContent = previous;
    }
    swapLabel(event.currentTarget);
  });

  draft.querySelector("button").addEventListener("click", event => {
    const file = draft.querySelector(".mini-row--mark");
    file.hidden = !file.hidden;
    draft.classList.toggle("ready", file.hidden);
    swapLabel(draft.querySelector("em"));
    swapLabel(event.currentTarget);
  });

  const field = rename.querySelector("input");
  const title = rename.querySelector(".mini-title");
  const address = rename.querySelector(".place-slug");

  function updateName() {
    const name = field.value.trim() || field.defaultValue;
    title.textContent = name;
    // Same conversion as normalizeSlug in the engine, applied to the name after “02 ”.
    address.textContent = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/œ/g, "oe")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled";
  }

  field.addEventListener("focus", () => field.select());
  field.addEventListener("input", updateName);
  field.addEventListener("blur", () => {
    field.value = field.value.trim() || field.defaultValue;
    updateName();
  });
  field.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") field.value = field.defaultValue;
    if (event.key === "Enter" || event.key === "Escape") field.blur();
  });
  rename.querySelector(".mini-edit").hidden = true;
  rename.querySelector(".mini-field").hidden = false;
  updateName();
  for (const example of [order, rename, draft]) example.querySelector("figcaption").hidden = false;
})();
