/** Exercise the Game cartridge as an author and as a reader, using real site builds. */
import { expect, test } from "bun:test";
import { cpSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { testSite } from "../packages/engine/src/core/test-site";
import { Journey } from "../starters/game/_templates/assets/journey.js";

const source = join(import.meta.dir, "../starters/game");

function game(files: Record<string, string>) {
  const site = testSite(files);
  for (const name of ["webette.config.ts", "_templates", "_plugins"]) {
    cpSync(join(source, name), join(site.root, name), { recursive: true });
  }
  return site;
}

function readStory(html: string) {
  return JSON.parse(html.match(/<script id="story" type="application\/json">([\s\S]+?)<\/script>/)![1]!);
}

test("a single page follows ordered folders, dialogue and cues without executing the script as markup", async () => {
  using site = game({
    "index/00 Cover.txt": "@bg #012345\nTwo\nTowns",
    "index/01 Station/02 Go.txt": "@shake screen\nNext train.\n-> À pied",
    "index/01 Station/01 Arrival.txt": [
      "// Hello", "@bg house", "@left guest", "@right host", "@music title", "@sound house",
      "@bounce left right", "[K] Hello </script><script>window.test=1</script>", "@left -", "Someone leaves.",
    ].join("\r\n"),
    "index/02 À pied/01 Walk.txt": "@bg #111\n@center guest\n[Guest] One\n@clear\n@full film | An empty platform\n@end Home",
    "_media/Cast/guest.png": "guest", "_media/Cast/host.webp": "host",
    "_media/Art/house.jpg": "picture", "_media/Art/film.mp4": "film",
    "_media/Art/film-poster.webp": "still", "_media/Bells/house.mp3": "sound",
    "_media/Music/title.ogg": "theme", "_media/Other/unused.jpg": "unused",
  });
  await site.build();
  const home = site.read("index.html");
  expect(home).not.toContain("<script>window.test");
  expect(home).not.toContain("showSceneMap");
  expect(home).not.toContain("Arrival.txt");
  expect(site.exists("station/index.html")).toBeFalse();
  expect(site.exists("assets/media/unused.jpg")).toBeFalse();
  expect(site.read("assets/media/house.jpg")).toBe("picture");
  expect(site.read("assets/media/house.mp3")).toBe("sound");
  const { title, cover, scenes } = readStory(home).fr;
  expect(title).toEqual(["Two", "Towns"]);
  expect(cover).toEqual({ color: "#012345" });
  const reader = new Journey(scenes);
  expect(reader.line.speaker).toBe("K");
  expect(reader.line.text).toBe("Hello </script><script>window.test=1</script>");
  expect(reader.line.effects).toEqual([{ target: "left", kind: "bounce" }, { target: "right", kind: "bounce" }]);
  expect(reader.line.sounds).toEqual(["assets/media/house.mp3"]);
  reader.advance();
  expect(reader.line.sounds).toEqual([]);
  expect(reader.line.effects).toEqual([]);
  expect(reader.line.music).toBe("assets/media/title.ogg");
  expect(reader.line.left).toBeUndefined();
  expect(reader.line.right).toBe("assets/media/host.webp");
  reader.advance();
  expect(reader.line.effects[0].target).toBe("screen");
  reader.advance();
  expect(reader.line.center).toBe("assets/media/guest.png");
  expect(reader.line.right).toBeUndefined();
  expect(reader.line.music).toBeUndefined();
  reader.advance();
  expect(reader.line.center).toBeUndefined();
  expect(reader.line.bg).toEqual({ video: "assets/media/film.mp4", poster: "assets/media/film-poster.webp" });
  expect(reader.ending).toBe("Home");
  expect(reader.advance()).toBeFalse();
});

test("Test shows the source and disconnected scenes, then follows a file edit and a moved backdrop", async () => {
  const intro = "index/01 Harbor/01 Boat.txt";
  using site = game({
    [intro]: "@bg Quai bleu\nThe quay\n@end Here",
    "index/02 Morning/01 Bell.txt": "Ring\n@end Morning",
    "_media/Quai bleu.webp": "original",
  });
  await using preview = await site.preview();
  const home = () => preview.read("index.html");
  await preview.render();
  expect(home()).toContain("showSceneMap");
  expect(readStory(home()).fr.scenes[1].problem).toBe("unreachable");
  expect(readStory(home()).fr.scenes[0].lines[0].source).toBe(intro + ":2");
  await expect(site.build()).rejects.toThrow("index/02 Morning");
  site.write(intro, "@bg Quai bleu\n[Jon] The pier\n-> Morning");
  site.write("_media/Art/marker.txt", "");
  renameSync(join(site.root, "_media/Quai bleu.webp"), join(site.root, "_media/Art/Quai bleu.webp"));
  await preview.render();
  expect(preview.read("assets/media/Quai bleu.webp")).toBe("original");
  expect(readStory(home()).fr.scenes[0].lines[0].text).toBe("The pier");
  site.write("_media/Art/Quai bleu.webp", "new");
  await preview.render();
  expect(preview.read("assets/media/Quai bleu.webp")).toBe("new");
  await site.build();
  expect(site.read("index.html")).not.toContain("showSceneMap");
  expect(site.read("index.html")).toContain("Quai%20bleu.webp");
  expect(home()).toContain("showSceneMap");
});

test("the title marks a draft story and Build keeps the last playable version", async () => {
  using site = game({ "index/01 Station/01 Arrival.txt": "Here\n@end Home" });
  await site.build();
  const published = site.read("index.html");
  site.write("index/draft.webt");
  await using preview = await site.preview();
  await preview.render();
  expect(preview.read("index.html")).toContain('data-copy="draft">Brouillon');
  await expect(site.build()).rejects.toThrow("index/draft.webt");
  expect(site.read("index.html")).toBe(published);
  rmSync(join(site.root, "index/draft.webt"));
  await preview.render();
  expect(preview.read("index.html")).not.toContain('data-copy="draft"');
});

test("the author gets the source of a mistake and the last working build stays playable", async () => {
  const file = "index/01 Pier/01 Night.txt";
  using site = game({ [file]: "Here\n@end Home" });
  await site.build();
  const previous = site.read("index.html");
  for (const [story, place] of [
    ["Start\n-> Missing", file + ":2"], ["Line\n@bg wrong\nLine\n@end Home", file + ":2"],
    ["@bounce left right\nLine\n@end Home", file + ":1"], ["@full lake\n@end Home", file + ":1"],
    ["@go train\nLine", file + ":1"], ["Hello\n- Forgot the arrow", file + ":2"],
    ["Start\n-> Pier", "No route to an ending"], ["Start\n@if Pier\nAgain\n@end Home", file + ":4"],
    ["No end", "Finish with a choice"], ["@bg ../../secret\nStart\n@end Home", file + ":1"],
    ["Here\n@music -\n@end Home", file + ":2"], ["Here\n@end Home\nLine", file + ":3"],
  ] as const) {
    site.write(file, story);
    await expect(site.build()).rejects.toThrow(place);
    expect(site.read("index.html")).toBe(previous);
  }
  site.write(file, "Here\n@end Home");
  site.write("index/02 PIER/Hello.txt", "Start\n@end Home");
  await expect(site.build()).rejects.toThrow("different name");
  rmSync(join(site.root, "index/02 PIER"), { recursive: true });
  site.write("_media/Cast/Guest.png", "one");
  site.write("_media/Sets/guest.jpg", "two");
  await expect(site.build()).rejects.toThrow("different names");
}, 15000);

test.skipIf(process.platform === "win32")("media shortcuts do not copy private files", async () => {
  using site = game({
    "index/01 Start/01 Intro.txt": "@bg lake\nVisit\n@end Here",
    "_media/marker.txt": "", "_private/lake.jpg": "not for export",
  });
  symlinkSync(join(site.root, "_private/lake.jpg"), join(site.root, "_media/lake.jpg"));
  await expect(site.build()).rejects.toThrow("Check “lake”");
  rmSync(join(site.root, "_media"), { recursive: true });
  symlinkSync(join(site.root, "_private"), join(site.root, "_media"));
  await expect(site.build()).rejects.toThrow("Check “lake”");
});

test("save, replay and rewind respect prior scenes, including a loop with an exit", async () => {
  using site = game({
    "index/01 Station/01 Go.txt": "Hello\n- Ring -> Bell\n- Go home -> Home",
    "index/02 Bell/01 Ring.txt": "Ding\n-> Station",
    "index/03 Home/01 Return.txt": "@if Bell\nAn echo\n@endif\nHome\n@end Good night",
  });
  await site.build();
  const { scenes } = readStory(site.read("index.html")).fr;
  const reader = new Journey(scenes);
  expect(reader.back()).toBeFalse();
  expect(reader.advance()).toBeFalse();
  expect(reader.advance(27)).toBeFalse();
  reader.advance(0);
  reader.advance();
  reader.advance(1);
  expect(reader.line.text).toBe("An echo");
  const save = reader.bookmark();
  expect(save.path).toEqual(["Station", "Bell", "Station", "Home"]);
  const loaded = Journey.restore(scenes, JSON.parse(JSON.stringify(save)))!;
  expect(loaded.line.text).toBe("An echo");
  expect(loaded.back()).toBeTrue();
  expect(loaded.choices).toHaveLength(2);
  loaded.rewind(0, 0);
  loaded.advance(1);
  expect(loaded.line.text).toBe("Home");
  for (const data of [null, {}, "invalid", { ...save, path: ["Station", "Station"] }, { ...save, offset: 45 },
    { ...save, time: {} }, { ...save, path: ["Station", "Missing"] }, { ...save, path: ["Bell"] }]) {
    expect(Journey.restore(scenes, data)).toBeNull();
  }
});
