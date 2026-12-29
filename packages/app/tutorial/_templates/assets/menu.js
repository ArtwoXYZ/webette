// The native disclosure still works if scripts are disabled.
const sections = document.querySelectorAll(".top-menu details");
for (const section of sections) {
  section.addEventListener("toggle", () => {
    if (section.open) {
      for (const other of sections) if (other !== section) other.open = false;
    }
  });
}
function closeOutside(event) {
  for (const section of sections) {
    if (section.open && !section.contains(event.target)) section.open = false;
  }
}
document.addEventListener("click", closeOutside);
document.addEventListener("focusin", closeOutside);
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  for (const section of sections) {
    if (!section.open) continue;
    section.open = false;
    section.querySelector("summary").focus();
  }
});
