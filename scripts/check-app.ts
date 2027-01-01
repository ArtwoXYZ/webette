/**
 * Installs the desktop app just packaged by `bun run package:app`, the way
 * a person would, then starts it and checks that it works: the window
 * loads the console, builds the tutorial, previews a draft and checks a publication offline.
 *
 *   bun run check:app
 *
 * The app runs its self-check (`WEBETTE_APP_SELF_CHECK` in
 * `packages/app/src/bun/index.ts`) and writes the result to a file; this
 * takes a screenshot of the screen (`packages/app/build/screenshot.png`),
 * removes the file, and the app quits.
 * This installs into the current user's folders, so it is meant for build
 * machines; it needs a desktop session (on Linux without a screen, run it
 * under `xvfb-run`).
 */

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { ARTIFACT_FOLDER, distributableFor } from "./app-artifacts";
import { NIGHTLY } from "../packages/app/src/shared/nightly";

const root = path.resolve(import.meta.dir, "..");
const nightly = process.env.WEBETTE_NIGHTLY;
const IDENTIFIER = nightly ? NIGHTLY.identifier : "org.webette.desktop";
const appName = nightly ? NIGHTLY.name : "Webette";
const TIMEOUT_MS = 5 * 60_000;
const SCREENSHOT = path.join(root, "packages", "app", "build", "screenshot.png");

/** Best effort: a missing screenshot never fails the check. */
function takeScreenshot(): void {
  const command =
    process.platform === "darwin"
      ? ["screencapture", "-x", SCREENSHOT]
      : process.platform === "win32"
        ? [
            "powershell",
            "-NoProfile",
            "-Command",
            "Add-Type -AssemblyName System.Windows.Forms,System.Drawing; " +
              "$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; " +
              "$bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height; " +
              "[System.Drawing.Graphics]::FromImage($bmp).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size); " +
              `$bmp.Save('${SCREENSHOT}')`,
          ]
        : ["import", "-window", "root", SCREENSHOT];
  const shot = Bun.spawnSync(command, { stdio: ["ignore", "inherit", "inherit"] });
  console.log(
    shot.exitCode === 0 ? `Screenshot: ${path.relative(root, SCREENSHOT)}` : "No screenshot taken."
  );
}

function run(command: string[], cwd: string): void {
  const result = Bun.spawnSync(command, { cwd, stdio: ["ignore", "inherit", "inherit"] });
  if (result.exitCode !== 0) {
    throw new Error(`"${command.join(" ")}" failed (exit code ${result.exitCode}).`);
  }
}

function findFile(dir: string, name: string): string | null {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile() && entry.name === name) return path.join(entry.parentPath, entry.name);
  }
  return null;
}

/** Where Electrobun's installers put the app (its `Utils.paths` app data folder). */
function installedApp(): string {
  const appData =
    process.platform === "win32"
      ? (process.env.LOCALAPPDATA ?? path.join(os.homedir(), "AppData", "Local"))
      : (process.env.XDG_DATA_HOME ?? path.join(os.homedir(), ".local", "share"));
  return path.join(appData, IDENTIFIER, "stable", "app");
}

// A confirmation window can keep the installer running on Windows and Mac.
// Wait for the installer itself to report success before dismissing it.
async function finishSetup(setup: string) {
  const child = Bun.spawn([setup], { cwd: path.dirname(setup), stdout: "pipe", stderr: "pipe" });
  let confirmed = false;
  async function forward(stream: ReadableStream<Uint8Array>) {
    const decoder = new TextDecoder();
    let tail = "";
    for await (const bytes of stream) {
      const output = decoder.decode(bytes, { stream: true });
      process.stdout.write(output);
      tail = (tail + output).slice(-4096);
      if (tail.includes("Installation completed successfully")) confirmed = true;
    }
  }
  const logs = Promise.all([forward(child.stdout), forward(child.stderr)]);
  const deadline = Date.now() + TIMEOUT_MS;
  while (!confirmed && child.exitCode === null && Date.now() < deadline) await Bun.sleep(200);
  if (confirmed) await Promise.race([child.exited, Bun.sleep(3000)]);
  if (child.exitCode === null) {
    if (!confirmed) takeScreenshot();
    child.kill();
  }
  const code = await child.exited;
  await logs;
  if (!confirmed && code !== 0) throw new Error(`Setup stopped without confirmation (exit code ${code}).`);
}

/** Installs the packaged file and returns the program that starts the app. */
async function install(installer: string, workDir: string): Promise<string> {
  if (process.platform === "darwin") {
    // The disk image holds the app: copy it out, as people drag it out.
    const mount = path.join(workDir, "volume");
    const app = path.join(workDir, `${appName}.app`);
    run(["hdiutil", "attach", "-nobrowse", "-readonly", "-mountpoint", mount, installer], workDir);
    try {
      const bundle = fs.readdirSync(mount).find(name =>
        name.replaceAll(" ", "") === `${appName.replaceAll(" ", "")}.app`);
      if (!bundle) throw new Error(`Missing ${appName} on the disk image.`);
      run(["cp", "-R", path.join(mount, bundle), app], workDir);
    } finally {
      run(["hdiutil", "detach", mount], workDir);
    }
    // A bundle whose signature does not hold is reported as "damaged" once
    // downloaded, with no way to open it: refuse it here.
    run(["codesign", "--verify", "--deep", "--strict", "--verbose=2", app], workDir);
    const launcher = path.join(app, "Contents", "MacOS", "launcher");
    // The first launch replaces the wrapper. Its completion dialog holds
    // the installation lock until someone clicks Close.
    if (process.env.WEBETTE_CHECK_UPDATE === "1") await finishSetup(launcher);
    return launcher;
  }

  // Linux and Windows: unpack the download, run the setup program it holds.
  run(["tar", "-xf", installer, "-C", workDir], workDir);
  const setup = findFile(workDir, process.platform === "win32" ? `${appName}-Setup.exe` : "installer");
  if (!setup) throw new Error(`No setup program in ${path.basename(installer)}.`);
  if (process.platform === "win32") await finishSetup(setup);
  else run([setup], path.dirname(setup));

  const launcher = path.join(
    installedApp(),
    "bin",
    process.platform === "win32" ? "launcher.exe" : "launcher"
  );
  if (!fs.existsSync(launcher)) {
    const listing = fs.existsSync(installedApp())
      ? fs.readdirSync(installedApp(), { recursive: true }).slice(0, 40).join("\n  ")
      : "(nothing installed)";
    throw new Error(`The setup did not install ${launcher}. Installed:\n  ${listing}`);
  }
  return launcher;
}

/** Only the relaunched app can acknowledge the completed transaction. */
async function checkUpdate(resultFile: string) {
  const deadline = Date.now() + TIMEOUT_MS;
  const target = Bun.file(resultFile + ".update");
  while (Date.now() < deadline) {
    await Bun.sleep(1000);
    if (fs.existsSync(resultFile)) {
      const { error, status } = await Bun.file(resultFile).json();
      if (error) throw new Error([error, status].filter(Boolean).join(" "));
    }
    if (!(await target.exists())) continue;
    const { folder, hash, version } = await target.json();
    const observed = Bun.file(path.join(folder, ".electrobun-observed-update-result.json"));
    if (!(await observed.exists())) continue;
    const { transaction_id } = await observed.json();
    const outcome = await Bun.file(path.join(folder, `.electrobun-update-${transaction_id}.result.json`)).json();
    if (!outcome.success || outcome.identifier !== NIGHTLY.identifier ||
        outcome.version !== version || outcome.hash !== hash) {
      throw new Error(`Unexpected update result: ${JSON.stringify(outcome)}`);
    }
    console.log(`Webette Nightly restarted on ${version} (${hash}).`);
    return;
  }
  throw new Error("The new Nightly did not confirm the update in time.");
}

try {
  const { version } = (await Bun.file(path.join(root, "packages", "app", "package.json")).json()) as {
    version: string;
  };
  const { published } = distributableFor(version, process.platform, process.arch, !!nightly);
  const installer = path.join(root, ARTIFACT_FOLDER, published);
  if (!fs.existsSync(installer)) {
    throw new Error(`No ${published}: run "bun run package:app" first.`);
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "webette-check-"));
  const launcher = await install(installer, workDir);
  for (const file of ["starter-carnet.zip", "starter-portfolio.zip", "starter-game.zip"]) {
    fs.copyFileSync(path.join(root, "websites/hub.webette.org/_templates/assets/downloads", file), path.join(workDir, file));
  }
  const resultFile = path.join(workDir, "result.json");
  // The installed console should discover both sites without loading their code.
  const sites = path.join(workDir, "sites");
  for (const name of ["atelier", "journal"]) {
    await Bun.write(path.join(sites, name, "webette.config.ts"), 'throw new Error("Not a build")');
  }
  run(["git", "init", "-q", "--template=", "-b", "dev"], sites);
  run(["git", "add", "."], sites);
  run(["git", "-c", "user.name=webette", "-c", "user.email=check@example.org",
    "-c", "commit.gpgSign=false", "-c", "core.hooksPath=/dev/null", "commit", "-qm", "Two sites"], sites);
  // The console should find this older copy in French only. Both languages
  // must still open the current lessons from the installed package.
  const profile = path.join(workDir, "profile");
  const earlier = path.join(profile, "tutorial-fr", "01 Playground", "01 Introduction", "00 intro.md");
  await Bun.write(earlier, "Bonjour, moi c’est Camille.");
  console.log(`Starting ${launcher}`);

  const app = Bun.spawn([launcher], {
    cwd: path.dirname(launcher),
    env: { ...process.env, WEBETTE_APP_SELF_CHECK: resultFile },
    stdio: ["ignore", "inherit", "inherit"],
  });

  if (process.env.WEBETTE_CHECK_UPDATE === "1") {
    await checkUpdate(resultFile);
    process.exit(0);
  }

  // On its first launch the macOS app unpacks itself and starts again as a
  // new process, leaving with code 0: only a failure ends the wait early.
  let failed = false;
  void app.exited.then((code) => (failed = code !== 0));
  const deadline = Date.now() + TIMEOUT_MS;
  while (!fs.existsSync(resultFile) && !failed && Date.now() < deadline) await Bun.sleep(1000);

  let resultText: string | null = null;
  if (fs.existsSync(resultFile)) {
    await Bun.sleep(500); // let the write finish
    resultText = fs.readFileSync(resultFile, "utf8");
    takeScreenshot();
    fs.rmSync(resultFile); // tells the app it can quit
  }
  // Leave the app a moment to quit on its own before stopping it.
  await Promise.race([app.exited, Bun.sleep(10_000)]);
  app.kill();

  if (resultText === null) {
    throw new Error(
      failed
        ? `The app stopped (exit code ${app.exitCode}) without a result: see its messages above.`
        : `The app wrote no result within ${TIMEOUT_MS / 60_000} minutes.`
    );
  }
  const result = JSON.parse(resultText) as {
    nightly?: string;
    uiLoaded?: boolean;
    fitsDisplay?: boolean;
    console?: { ok: boolean; error?: string };
    previewOpened?: boolean;
    folderOpened?: boolean;
    previewStopped?: boolean;
    homePageBuilt?: boolean;
    privateModel?: boolean;
  };
  console.log(JSON.stringify(result, null, 2));
  if (!result.uiLoaded) throw new Error("The window did not load the interface.");
  if (result.nightly !== (nightly || undefined)) {
    throw new Error("The installed edition does not match the requested build.");
  }
  if (!result.console?.ok) throw new Error(result.console?.error ?? "The console did not respond.");
  const portfolio = path.join(workDir, "portfolio", "_public");
  const home = await Bun.file(path.join(portfolio, "index.html")).text();
  if (!/--image: #[a-f\d]{6}/.test(home) || !home.includes("portfolio.js") || fs.existsSync(path.join(portfolio, "_plugins"))) {
    throw new Error("The installed portfolio did not build with its plugins.");
  }
  const game = path.join(workDir, "game", "_public");
  const story = await Bun.file(path.join(game, "index.html")).text();
  if (!story.includes("reader.js") || !story.includes('id="story"') || story.includes("showSceneMap") ||
      !fs.existsSync(path.join(game, "assets/media/minuit.mp3")) ||
      !fs.existsSync(path.join(game, "assets/media/traversee.webm"))) {
    throw new Error("The installed visual novel did not build with its soundtrack and video.");
  }
  if (await Bun.file(earlier).text() !== "Bonjour, moi c’est Camille.") {
    throw new Error("The new tutorial replaced earlier edits.");
  }
  for (const [folder, lesson] of [
    ["tutorial", "01 Change a word/01 Hello.md"],
    ["tutorial-fr", "01 Changer un mot/01 Bonjour.md"],
  ] as const) {
    const file = Bun.file(path.join(profile, "Playground", folder, "01 Playground", lesson));
    if (!(await file.text()).includes("Bebette")) throw new Error(`Missing first lesson in ${folder}.`);
  }
  if (!result.fitsDisplay) throw new Error("The console does not fit in the desktop work area.");
  if (!result.previewOpened) throw new Error("Website did not open the preview.");
  if (!result.folderOpened) throw new Error("Folder did not request the active site folder.");
  if (!result.previewStopped) throw new Error("Stop left a running preview.");
  if (!result.homePageBuilt) throw new Error("The app did not build its tutorial site.");
  if (!result.privateModel) throw new Error("Missing private model or leftover preview.");
  console.log("\nThe app installs, starts, builds, previews and reviews its tutorial site offline.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
