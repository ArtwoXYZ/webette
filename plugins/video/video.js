/** Build video posters once per source. Only run external tools on a cache miss. */
import { constants } from "node:fs";
import { copyFile, lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const builds = new WeakMap();

async function run(tool, args) {
  if (!Bun.which(tool)) throw new Error(`Install FFmpeg and ffprobe to use the video plugin. Missing ${tool}.`);
  const process = Bun.spawn([tool, "-v", "error", ...args], {
    stdin: "ignore", stdout: "pipe", stderr: "pipe",
  });
  const [code, output, error] = await Promise.all([
    process.exited, new Response(process.stdout).text(), new Response(process.stderr).text(),
  ]);
  if (code !== 0) throw new Error(`${tool} failed. ${error.trim().slice(0, 500)}`);
  return output;
}

async function regularFile(file) {
  const stat = await lstat(file).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (stat && !stat.isFile()) throw new Error(`Expected a regular file at ${file}`);
  return stat;
}

async function processVideo(source, temp, options) {
  const input = ["-protocol_whitelist", "file", "-i", source];
  const info = JSON.parse(await run("ffprobe", [
    "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height:format=duration",
    "-of", "json", ...input,
  ]));
  const stream = info.streams?.[0];
  if (!stream?.width || !stream.height) throw new Error(`No video stream in ${source}`);
  const duration = Number(info.format?.duration);
  const position = duration > 0 ? Math.min(options.second, duration / 2) : 0;
  const common = ["-nostdin", "-threads", "1", "-filter_threads", "1"];
  await run("ffmpeg", [
    ...common, "-ss", String(position), ...input, "-map", "0:v:0", "-an",
    "-frames:v", "1", "-vf", `scale='min(iw,${options.width})':-2`,
    "-q:v", "3", join(temp, "poster.jpg"),
  ]);
  if (!(await regularFile(join(temp, "poster.jpg")))?.size) throw new Error(`No frame found in ${source}`);
  if (options.transcode) {
    await run("ffmpeg", [
      ...common, ...input, "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1",
      "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-threads", "2",
      "-pix_fmt", "yuv420p", "-preset", "fast", "-crf", "23", "-c:a", "aac",
      "-movflags", "+faststart", join(temp, "player.mp4"),
    ]);
  }
  return {
    width: stream.width, height: stream.height, codec: stream.codec_name,
    ...(Number.isFinite(duration) ? { duration } : {}),
  };
}

async function prepare(block, ctx) {
  const { width = 720, second = 1, transcode = false } = ctx.thisPluginConfig ?? {};
  if (!Number.isInteger(width) || width < 32 || width > 4096 ||
    !Number.isFinite(second) || second < 0 || typeof transcode !== "boolean") {
    throw new Error("Check video width (32–4096), second (0 or more) and transcode (true or false).");
  }
  const source = join(ctx.rootDir, block.path);
  const info = await regularFile(source);
  if (!info) throw new Error(`Missing video: ${block.path}`);
  const id = Bun.hash(block.path).toString(36);
  const key = JSON.stringify([1, info.size, info.mtimeMs, info.ctimeMs, width, second, transcode]);
  const cache = join(ctx.rootDir, ctx.env.logging.dirName, "video");
  await mkdir(cache, { recursive: true });
  if (!(await lstat(cache)).isDirectory()) throw new Error("Check the video cache folder.");
  const metaFile = join(cache, id + ".json");
  const poster = join(cache, id + ".jpg");
  const player = join(cache, id + ".mp4");
  let stored;
  if (await regularFile(metaFile)) {
    const json = await readFile(metaFile, "utf8");
    try { stored = JSON.parse(json); } catch { /* Rebuild an incomplete cache. */ }
  }
  if (stored?.key !== key || !(await regularFile(poster))?.size || (transcode && !(await regularFile(player))?.size)) {
    const temp = await mkdtemp(join(cache, ".encode-"));
    try {
      stored = { key, meta: await processVideo(source, temp, { width, second, transcode }) };
      await writeFile(join(temp, "video.json"), JSON.stringify(stored));
      await rm(metaFile, { force: true });
      await rename(join(temp, "poster.jpg"), poster);
      if (transcode) await rename(join(temp, "player.mp4"), player);
      else await rm(player, { force: true });
      await rename(join(temp, "video.json"), metaFile);
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }

  // Copy files directly so long clips do not have to fit in memory.
  const folder = "assets/webette-video";
  const output = join(ctx.rootDir, ctx.env.build.outputDirName);
  await mkdir(join(output, folder), { recursive: true });
  async function publish(file, extension) {
    const relative = `${folder}/${id}.${extension}`;
    await copyFile(file, join(output, relative), constants.COPYFILE_EXCL);
    ctx.addExpectedOutput(relative);
    return "/" + relative;
  }
  return {
    ...stored.meta,
    poster: await publish(poster, "jpg"),
    ...(transcode ? { mp4: await publish(player, "mp4") } : {}),
  };
}

export default {
  pluginId: "video",

  onResolved(site, ctx) {
    // A reference block retains its .webt path. Its route points to the
    // resolved video, even if the referencing entry comes first.
    const sources = new Map();
    function visit(blocks) {
      for (const block of blocks) {
        if (block.type === "video" && block.ext !== ".webt" && block.route) sources.set(block.route, block);
        if (block.subBlocks) visit(block.subBlocks);
      }
    }
    for (const collection of site.collections ?? []) for (const entry of collection.entries) visit(entry.blocks);
    for (const entry of site.rootEntries ?? []) visit(entry.blocks);
    if (site.indexes?.root) visit(site.indexes.root.blocks);
    for (const entry of Object.values(site.indexes?.collections ?? {})) visit(entry.blocks);
    builds.set(ctx.tags, { sources, files: new Map(), queue: Promise.resolve() });
  },

  async transformBlock(block, ctx) {
    if (block.type !== "video" || !ctx.readContent || ctx.modelOnly) return;
    const build = builds.get(ctx.tags);
    const source = build.sources.get(block.route) ?? block;
    if (!build.files.has(source.path)) {
      build.queue = build.queue.then(() => prepare(source, ctx));
      build.files.set(source.path, build.queue);
    }
    const meta = await build.files.get(source.path);
    return { ...block, content: { ...block.content, meta: { ...block.content?.meta, ...meta } } };
  },
};
