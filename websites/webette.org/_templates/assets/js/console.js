// The three keys are ordinary links to screenshots. Open them in place
// when the browser can manage the focus and Escape key for us.
(() => {
  const photo = document.querySelector(".app-photo");
  if (!photo?.showModal) return;

  const name = photo.querySelector("#photo-name");
  const caption = photo.querySelector("#photo-caption");
  for (const link of document.querySelectorAll(".band--buttons h3 a")) {
    const description = link.title;
    link.removeAttribute("title");
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();

      const image = new Image(1080, 730);
      image.alt = "";
      image.src = link.href;
      name.textContent = link.textContent;
      caption.textContent = description;
      caption.before(image);
      photo.showModal();
    });
  }

  photo.addEventListener("click", event => {
    if (event.target === photo) photo.close();
  });
  photo.addEventListener("close", () => photo.querySelector("img")?.remove());
})();
