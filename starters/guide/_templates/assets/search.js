// Leave the table of contents usable even if search is unavailable.
const search = document.querySelector("#contents search");
const input = search.querySelector("input");
const results = search.querySelector("ol");
const statusLine = search.querySelector("[role=status]");
const fold = text => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

async function start() {
  const response = await fetch("/webette.json", { cache: "no-cache" });
  if (!response.ok) return;
  const model = await response.json();
  const lessons = model.collections.flatMap(chapter => chapter.entries).concat(model.rootEntries);
  if (!lessons.length) return;
  search.hidden = false;
  input.addEventListener("input", () => {
    const words = fold(input.value).match(/[\p{L}\d]+/gu) ?? [];
    results.replaceChildren();
    statusLine.textContent = "";
    if (!words.length) return;
    for (const lesson of lessons) {
      const title = [lesson.name, lesson.description, ...lesson.tags].join(" ");
      const matches = text => words.every(word => text.includes(word));
      const part = lesson.passages?.find(p => matches(fold(title + " " + p.heading + " " + p.text)));
      if (!part && !matches(fold(title))) continue;
      const link = document.createElement("a");
      link.href = lesson.route + (part?.id ? "#" + encodeURIComponent(part.id) : "");
      link.textContent = lesson.name + (part?.heading ? " · " + part.heading : "");
      const item = document.createElement("li");
      item.append(link);
      results.append(item);
    }
    const count = results.childElementCount;
    statusLine.textContent = count === 0 ? "No lessons found." : count === 1 ? "1 lesson" : count + " lessons";
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) results.querySelector("a")?.click();
  });
}

start().catch(() => { search.hidden = true; });
