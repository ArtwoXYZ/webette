/** Keep webette.org usable as a standalone folder in the console. */
import { resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
export const showcase = resolve(root, "websites/webette.org/_templates/assets");

export async function showcaseAssets() {
  const files = new Map<string, Uint8Array>();
  const copy = async (target: string, source: string) => {
    files.set(target, await Bun.file(resolve(root, source)).bytes());
  };
  for (const name of ["cartridge.css", "shell.svg", "socket.svg"]) {
    await copy("cartridge/" + name, "packages/app/src/web/assets/cartridge/" + name);
  }
  for (const id of ["portfolio", "blog", "game"]) {
    await copy("cartridge/" + id + ".png", "starters/" + id + "/_starter/label.png");
  }
  const portfolio = "websites/hub.webette.org/_templates/assets/portfolio/assets/images/projets/";
  await copy("images/grotte.webp", portfolio + "see-america/deux-visiteurs-dans-une-grotte-bleue@small.webp");
  await copy("images/chat-noir.webp", portfolio + "chats/le-chat-noir-de-rodolphe-salis@small.webp");

  // Only the synth and Artwo's MIDI parts. The lo-fi recording stays in the app.
  const entry = resolve(root, "console-theme.ts");
  const result = await Bun.build({
    root,
    entrypoints: [entry],
    files: { [entry]: 'export { renderMusicLoop } from "./packages/app/src/web/music";' },
    target: "browser",
    format: "esm",
  });
  if (!result.success) throw new AggregateError(result.logs, "Could not bundle the console music");
  const credit = "// Artwo’s webette theme. Refresh from the console with bun run package:showcase.\n";
  files.set("js/console-theme.js", new TextEncoder().encode(credit + await result.outputs[0]!.text()));
  return files;
}

if (import.meta.main) {
  for (const [file, contents] of await showcaseAssets()) {
    await Bun.write(resolve(showcase, file), contents);
    console.log("webette.org", file);
  }
}
