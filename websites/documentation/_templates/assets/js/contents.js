// The links and section toggles work before the optional filter loads.
function words(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
}

for (const tree of document.querySelectorAll(".tree")) {
  const filter = tree.querySelector(".filter");
  const input = filter.querySelector("input");
  const result = tree.querySelector(".result");
  const start = tree.querySelector(".start");
  const directory = tree.querySelector(".directory");
  const sections = [...tree.querySelectorAll("details")].map(section => {
    const title = section.querySelector("summary").textContent;
    return {
      section,
      overview: section.querySelector(".overview"),
      topics: [...section.querySelectorAll("[data-summary]")].map(item => ({
        item, text: words(`${title} ${item.textContent} ${item.dataset.summary}`),
      })),
    };
  });

  let filtering = false;
  function update() {
    const query = words(input.value);
    const parts = query.split(" ");
    start.hidden = !parts.every(part => words(start.textContent).includes(part));
    let total = start.hidden ? 0 : 1;
    for (const group of sections) {
      const { section, topics, overview } = group;
      if (!filtering) group.wasOpen = section.open;
      let count = 0;
      for (const { item, text } of topics) {
        item.hidden = !parts.every(part => text.includes(part));
        if (!item.hidden) count++;
      }
      overview.hidden = Boolean(query);
      section.hidden = count === 0;
      section.open = query ? count > 0 : group.wasOpen;
      total += count;
    }
    filtering = Boolean(query);
    directory.scrollTop = 0;
    result.textContent = !query ? "" : total === 0 ? result.dataset.none :
      total === 1 ? result.dataset.one : `${total} ${result.dataset.many}`;
  }
  input.addEventListener("input", update);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && filtering && !event.isComposing) {
      const links = [...tree.querySelectorAll("a")].filter(link => link.getClientRects().length);
      if (links.length === 1) links[0].click();
    }
    if (event.key === "Escape" && input.value) {
      event.preventDefault();
      input.value = "";
      update();
    }
  });
  filter.hidden = false;
  update();

  // Reveal the current topic in a short window without moving the article.
  const current = directory.querySelector("[aria-current]");
  if (current && tree.closest(".desktop")) {
    document.fonts.ready.then(() => {
      if (filtering || directory.scrollTop) return;
      const delta = current.getBoundingClientRect().bottom - directory.getBoundingClientRect().bottom;
      if (delta > 0) directory.scrollTop = delta + 12;
    });
  }
}
