/** A short silent test clip is generated locally when FFmpeg is installed. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { testSite } from "../packages/engine/src/core/test-site";

const plugins = [join(import.meta.dir, "video/video.js")];

test("video options are validated before encoding and a bad source cannot replace the site", async () => {
  using blog = testSite({ "Clips/Day/first.mp4": "not a movie" });
  await blog.build();
  blog.configure({ plugins, pluginConfig: { video: { width: "720" } } });
  await expect(blog.build()).rejects.toThrow("video width");
  blog.configure({ plugins });
  await expect(blog.build()).rejects.toThrow(/ffprobe|FFmpeg/);
  expect(blog.exists("clips/day/index.html")).toBeTrue();
}, 20000);

test.skipIf(!Bun.which("ffmpeg") || !Bun.which("ffprobe"))("poster, metadata and optional player survive rebuilds without rerunning FFmpeg", async () => {
  using blog = testSite({
    "Clips/Before/video-reference.webt": "collection: clips, entry: day, block: first.mp4",
    "Clips/Day/first.mp4": "",
    "_templates/layout/post.hbs": "{{#each blocks}}{{content.meta.width}} × {{content.meta.height}} {{content.meta.codec}} {{content.meta.duration}} {{content.meta.poster}} {{content.meta.mp4}}{{/each}}",
  });
  const clip = join(blog.root, "Clips/Day/first.mp4");
  const ffmpeg = Bun.spawnSync(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc2=size=128x72:duration=1:rate=8", "-threads", "1", "-c:v", "mpeg4", "-y", clip]);
  expect(ffmpeg.exitCode, ffmpeg.stderr.toString()).toBe(0);
  const transcode = Bun.spawnSync(["ffmpeg", "-v", "error", "-encoders"]).stdout.toString().includes("libx264 ");
  blog.configure({ plugins, pluginConfig: { video: { width: 96, transcode } } });
  await blog.build();
  const page = blog.read("clips/day/index.html");
  expect(page).toContain("128 × 72 mpeg4 1");
  const poster = page.match(/assets\/webette-video\/\w+\.jpg/)![0];
  expect(blog.read("clips/before/index.html")).toContain(poster);
  expect(readFileSync(join(blog.output, poster)).subarray(0, 2).toString("hex")).toBe("ffd8");
  if (transcode) {
    const mp4 = page.match(/assets\/webette-video\/\w+\.mp4/)![0];
    const codec = Bun.spawnSync(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name", join(blog.output, mp4)]);
    expect(codec.stdout.toString()).toContain("h264");
  }
  const dir = join(blog.root, ".webette/video");
  const original = () => readdirSync(dir).map(name => statSync(join(dir, name)).mtimeMs);
  const timestamps = original();
  const path = process.env.PATH;
  try {
    process.env.PATH = "";
    await blog.build();
  } finally { process.env.PATH = path; }
  expect(original()).toEqual(timestamps);
  expect(blog.read("clips/day/index.html")).toBe(page);
  blog.configure({ plugins, pluginConfig: { video: { width: 48 } } });
  await blog.build();
  expect(original()).not.toEqual(timestamps);
  expect(blog.read("clips/day/index.html")).not.toContain(".mp4");
}, 45000);
