/** Turn the folders in index into a single, self-contained script for the reader. */
import { lstat, readFile, readdir } from "node:fs/promises";
import { extname, join } from "node:path";

const positions = ["left", "center", "right"];
const pictures = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"];
const movies = [".mp4", ".webm"];
const audio = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"];
const key = name => name.trim().normalize("NFC").toLowerCase();
const visible = blocks => (blocks ?? []).filter(block => !block.skipRender);
const fail = (at, message) => { throw new Error(`${at} — ${message}`); };

// Resolve names from real files, never paths supplied in the story. Moving a
// file between subfolders of _media leaves its lines in the script intact.
async function library(ctx) {
  const visuals = new Map(), tracks = new Map();
  const used = new Map();
  const root = join(ctx.rootDir, "_media");
  async function visit(dir) {
    for (const file of await readdir(join(root, dir), { withFileTypes: true })) {
      if (/^[._]/.test(file.name)) continue;
      const path = join(dir, file.name);
      if (file.isDirectory()) await visit(path);
      if (!file.isFile()) continue;
      const ext = extname(file.name).toLowerCase();
      if (![...pictures, ...movies, ...audio].includes(ext)) continue;
      const id = key(file.name.slice(0, -ext.length));
      const sources = audio.includes(ext) ? tracks : visuals;
      if (sources.has(id)) fail("_media", `Give “${path}” and “${sources.get(id).path}” different names.`);
      sources.set(id, { path, ext, name: file.name });
    }
  }
  const folder = await lstat(root).catch(error => { if (error.code !== "ENOENT") throw error; });
  if (folder?.isDirectory()) await visit("");

  function get(name, formats, at) {
    const file = (formats === audio ? tracks : visuals).get(key(name));
    if (!file || !formats.includes(file.ext)) {
      fail(at, `Check “${name}” in _media. Use the file name without its extension (${formats.join(", ")}).`);
    }
    const dest = "assets/media/" + file.name;
    used.set(dest, file.path);
    return "assets/media/" + encodeURIComponent(file.name);
  }

  return {
    sound: (name, at) => get(name, audio, at),
    actor: (name, at) => get(name, pictures, at),
    backdrop(name, at) {
      if (/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(name)) return { color: name };
      const src = get(name, [...pictures, ...movies], at);
      if (!movies.includes(visuals.get(key(name)).ext)) return { image: src };
      const poster = name + "-poster";
      return { video: src, poster: visuals.has(key(poster)) ? get(poster, pictures, at) : undefined };
    },
    async publish() {
      for (const [dest, file] of used) await ctx.writeOutput(dest, await readFile(join(root, file)));
    },
  };
}

function* lines(files) {
  for (const file of files) {
    if (file.ext?.toLowerCase() !== ".txt" || typeof file.content?.raw !== "string") {
      fail(file.path, "Put the script in .txt files and the pictures and sounds in _media.");
    }
    for (const [i, raw] of file.content.raw.split(/\r\n?|\n/).entries()) {
      const text = raw.trim();
      if (!text || text.startsWith("//")) continue;
      yield { text, at: `${file.path}:${i + 1}` };
    }
  }
}

// A frame holds everything needed to redraw a line. One-shot cues stay on
// that line, so loading a save never has to replay a sound or an animation.
function scene(folder, find, media, preview) {
  const result = { name: folder.name, lines: [], choices: [] };
  if (preview) result.folder = folder.path;
  const stage = {};
  let effects = [], sounds = [], pending, when;
  const clearCast = () => { for (const pos of positions) delete stage[pos]; };

  for (const { text, at } of lines(visible(folder.subBlocks))) {
    const choice = /^-\s+(.+?)\s+->\s+(.+)$/.exec(text);
    if (result.ending || result.next !== undefined || (result.choices.length && !choice)) {
      fail(at, "Keep all choices together at the end of the scene.");
    }
    if (choice || text.startsWith("->") || /^@end(?:\s|$)/.test(text)) {
      if (pending) fail(pending, "Add a line to show this cue before leaving the scene.");
      if (when !== undefined) fail(at, "Close the optional dialogue with @endif first.");
      if (choice) {
        const label = choice[1].trim();
        if (result.choices.some(item => item.label === label)) fail(at, "Give each choice a different label.");
        result.choices.push({ label, to: find(choice[2], at) });
      } else if (text.startsWith("->")) result.next = find(text.slice(2), at);
      else {
        result.ending = text.slice(4).trim();
        if (!result.ending) fail(at, "Give this ending a name after @end.");
      }
      continue;
    }
    if (/^-\s/.test(text)) fail(at, "Write a choice like “- Take the train -> The journey”.");

    const [, command, value = ""] = /^@(\S+)(?:\s+(.+))?$/.exec(text) ?? [];
    if (command === "endif") {
      if (when === undefined || value) fail(at, "Use @endif after @if and the extra dialogue.");
      when = undefined;
      continue;
    }
    if (command === "if") {
      if (pending || when !== undefined) fail(at, "Put @if between lines of dialogue. Close it with @endif.");
      when = find(value, at);
      continue;
    }
    if (command && when !== undefined) fail(at, "Keep only text inside @if. Use @endif before the next cue.");
    if (command && command !== "full") {
      pending = at;
      if (command === "bg") stage.bg = media.backdrop(value, at);
      else if (positions.includes(command)) {
        if (value === "-") delete stage[command];
        else stage[command] = media.actor(value, at);
      } else if (command === "clear" && !value) clearCast();
      else if (command === "music") stage.music = value === "-" ? undefined : media.sound(value, at);
      else if (command === "sound") sounds.push(media.sound(value, at));
      else if (command === "shake" || command === "bounce") {
        for (const target of value.split(/\s+/)) {
          if (target !== "screen" && !(positions.includes(target) && stage[target])) {
            fail(at, "Animate screen or a visible character (left, center, right).");
          }
          effects.push({ target, kind: command });
        }
      } else fail(at, `Unknown cue “${text}”. Check the list in _plugins/visual-novel/README.md.`);
      continue;
    }

    let line;
    if (command === "full") {
      const [art, ...rest] = value.split("|");
      const caption = rest.join("|").trim();
      if (!caption) fail(at, "Describe this full-screen picture after | for readers who cannot see it.");
      stage.bg = media.backdrop(art.trim(), at);
      clearCast();
      line = { full: true, text: caption };
    } else {
      const speech = /^\[([^\]]+)\]\s*(.+)$/.exec(text);
      if (text.startsWith("[") && !speech) fail(at, "Write a line like “[Ada] Hello!”");
      line = speech ? { speaker: speech[1].trim(), text: speech[2] } : { text };
    }
    for (const { target } of effects) {
      if (target !== "screen" && !stage[target]) fail(at, `The character on the ${target} has left the scene.`);
    }
    result.lines.push({ ...stage, ...line, when, sounds, effects, source: preview ? at : undefined });
    effects = [];
    sounds = [];
    pending = undefined;
  }
  if (pending) fail(pending, "Add a line after this cue.");
  if (when !== undefined) fail(folder.path, "Close the optional dialogue with @endif.");
  if (!result.lines.some(line => line.when === undefined)) fail(folder.path, "Write at least one line everyone will see.");
  if (!result.choices.length && result.next === undefined && !result.ending) {
    fail(folder.path, "Finish with a choice, -> followed by a scene name, or @end followed by an ending title.");
  }
  return result;
}

function checkPaths(scenes, folders, preview) {
  const edges = scenes.map(scene => scene.next !== undefined ? [scene.next] : scene.choices.map(c => c.to));
  const seen = new Set([0]);
  for (const index of seen) for (const next of edges[index]) seen.add(next);
  // A loop is fine as long as it has a way out.
  const exits = new Set();
  scenes.forEach((s, i) => { if (s.ending) exits.add(i); });
  for (const target of exits) edges.forEach((list, i) => { if (list.includes(target)) exits.add(i); });
  scenes.forEach((s, i) => {
    const problem = !seen.has(i) ? "unreachable" : !exits.has(i) ? "loop" : null;
    if (!problem) return;
    if (preview) s.problem = problem;
    else fail(folders[i].path, problem === "loop" ? "No route to an ending. Add a way out of the loop."
      : "No path from the opening scene. Link to this folder from a choice or an arrow.");
  });
}

function story(blocks, title, media, preview) {
  const folders = blocks.filter(b => b.type === "folder");
  if (!folders.length) fail("index", "Add a folder for the first scene.");
  const byName = new Map();
  folders.forEach((folder, i) => {
    if (byName.has(key(folder.name))) fail(folder.path, "Give each scene a different name, ignoring its number.");
    byName.set(key(folder.name), i);
  });
  const find = (name, at) => {
    const index = byName.get(key(name));
    if (index === undefined) fail(at, `No scene named “${name.trim()}”. Use the folder name without its number.`);
    return index;
  };
  const heading = [];
  let cover;
  for (const { text, at } of lines(blocks.filter(b => b.type !== "folder"))) {
    if (text.startsWith("@bg ")) cover = media.backdrop(text.slice(4).trim(), at);
    else if (text.startsWith("@")) fail(at, "Only the title and @bg belong here. Put the story in a scene folder.");
    else heading.push(text);
  }
  const scenes = folders.map(folder => scene(folder, find, media, preview));
  checkPaths(scenes, folders, preview);
  return { title: heading.length ? heading : [title], cover: cover ?? scenes[0].lines[0].bg, scenes };
}

export default {
  pluginId: "visual-novel",
  async onResolved(site, ctx) {
    if (!ctx.readContent || ctx.modelOnly) return;
    const root = site.indexes?.root;
    if (!root) fail("index", "Check that the index folder contains the story. If you marked the whole game as a draft, remove index/draft.webt when it’s ready to publish.");
    const media = await library(ctx);
    const blocks = visible(root.blocks);
    const lang = ctx.siteConfig?.lang?.split("-")[0] ?? "en";
    const books = {};
    // Translations are optional. A single story needs only index/01 Scene.
    if (blocks.length && blocks.every(b => b.type === "folder" && /^(fr|en)$/.test(b.rawName))) {
      for (const b of blocks) books[b.rawName] = story(visible(b.subBlocks), ctx.siteConfig.title, media, ctx.preview);
    } else {
      books[lang] = story(blocks, ctx.siteConfig.title, media, ctx.preview);
    }
    await media.publish();
    // Inert JSON inside the page. A line containing </script> must stay text.
    root.novel = JSON.stringify(books).replaceAll("<", "\\u003c");
  },
};
