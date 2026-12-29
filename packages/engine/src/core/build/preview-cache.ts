/** Reuse pure conversions during one preview. Every build still gets a fresh output. */
import { createHash } from "node:crypto";
import { readFile, stat, writeFile } from "node:fs/promises";
import type { OutputInfo, Sharp } from "sharp";

const MiB = 1024 * 1024;
const imageBudget = 24 * MiB;

/** Limit both retained bytes and the number of small entries. */
export class RecentResults<T> {
  private entries = new Map<string, { value: T; size: number }>();
  private used = 0;

  constructor(private readonly limit: number) {}

  clear() {
    this.entries.clear();
    this.used = 0;
  }

  get(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, bytes: number) {
    const size = bytes + key.length * 2;
    if (size > this.limit) return;
    const previous = this.entries.get(key);
    if (previous) {
      this.used -= previous.size;
      this.entries.delete(key);
    }
    this.entries.set(key, { value, size });
    this.used += size;
    while (this.used > this.limit || this.entries.size > 1024) {
      const oldest = this.entries.keys().next().value!;
      this.used -= this.entries.get(oldest)!.size;
      this.entries.delete(oldest);
    }
  }
}

type Picture = { data: Buffer; info: OutputInfo };
type Source = { input: Buffer; digest: string };

export class PreviewCache {
  readonly html = new RecentResults<string>(8 * MiB);
  readonly images = new RecentResults<Picture>(imageBudget);

  clear() {
    this.html.clear();
    this.images.clear();
  }
}

/** Snapshot each source once per build. A name and modification time alone
 * cannot distinguish a replacement photo saved with the original date. */
export class PreviewPass {
  private sources = new Map<string, Promise<Source | undefined>>();
  private remaining = 32 * MiB;

  constructor(readonly cache: PreviewCache) {}

  private async snapshot(file: string) {
    const { size } = await stat(file);
    if (size > this.remaining) return;
    this.remaining -= size;
    const input = await readFile(file);
    const digest = createHash("sha256").update(input).digest("hex");
    return { input, digest };
  }

  async writeImage(
    file: string,
    target: string,
    recipe: string,
    prepare: (input: string | Buffer) => Sharp,
  ) {
    if (!this.sources.has(file)) this.sources.set(file, this.snapshot(file));
    const source = await this.sources.get(file);
    if (!source) return prepare(file).toFile(target);

    const key = source.digest + recipe;
    const saved = this.cache.images.get(key);
    if (saved) {
      await writeFile(target, saved.data);
      return saved.info;
    }

    const info = await prepare(source.input).toFile(target);
    if (info.size <= imageBudget) {
      const data = await readFile(target);
      this.cache.images.set(key, { data, info }, data.length);
    }
    return info;
  }
}
