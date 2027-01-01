/** Exercise the installed console on a disposable copy of the tutorial. */
import { loadRecording, LOOP_SECONDS, renderMusicLoop } from "./music";
import { host } from "./host";
import { getLocale, t, type MessageKey } from "./i18n";

export async function checkConsole(frameless: boolean) {
  function element(selector: string) {
    return document.querySelector<HTMLElement>(selector);
  }

  async function waitFor<T>(name: string, find: () => T | null | undefined) {
    const deadline = Date.now() + 90_000;
    while (Date.now() < deadline) {
      const match = find();
      if (match) return match;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    const message = element("#screen-popup:not([hidden]) .popup-message")?.textContent;
    throw new Error(`Waiting for ${name}. ${message ?? ""}`);
  }

  const available = async (selector: string) => {
    const control = await waitFor(selector, () => element(selector));
    if (!control.getClientRects().length || control.closest("[inert], [hidden], [aria-disabled=true]")) {
      throw new Error(`Unavailable control: ${selector}`);
    }
    return control;
  };
  const click = async (selector: string) => (await available(selector)).click();

  // The lower lip is where a pointer can miss the moving part of a key.
  async function pressTest(running: boolean) {
    const key = await available(running ? "#dev" : "#dev.next-action");
    if (key.classList.contains("btn-glow") !== running) throw new Error("Incorrect Test light");
    const rim = key.getBoundingClientRect();
    const cap = key.querySelector(".btn-clip")!.getBoundingClientRect();
    const hit = document.elementFromPoint(rim.left + rim.width / 2, (cap.bottom + rim.bottom) / 2);
    if (cap.bottom >= rim.bottom || hit !== key) throw new Error("Unreachable Test key edge");
    key.click();
  }

  const action = async (key: MessageKey) => {
    const button = await waitFor(key, () =>
      [...document.querySelectorAll<HTMLButtonElement>("#screen-popup:not([hidden]) button")]
        .find(item => item.firstChild?.textContent === t(key)));
    button.click();
  };

  try {
    if (frameless) {
      const initial = await host.getWindowFrame();
      const handles = document.querySelectorAll<HTMLElement>(".window-resize-handle");
      if (handles.length !== 8) throw new Error("Missing window edges");
      for (const [width, height] of [[540, 388], [368, 568], [682, 678], [initial.width, initial.height]] as const) {
        await host.setWindowFrame({ ...initial, width, height });
        await waitFor(`window resize to ${width} × ${height}`, () =>
          Math.abs(innerWidth - width) <= 1 && Math.abs(innerHeight - height) <= 1);
        for (const control of [element("#power")!, ...handles]) {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          if (!box.width || !box.height || !control.contains(hit)) {
            throw new Error(`Unreachable ${control.id || control.dataset.edge} at ${innerWidth} × ${innerHeight}`);
          }
        }
      }
      await click("#power");
    }
    const screen = element("#screen")!;
    const folder = await waitFor("folder cue", () => element("#open-folder.next-action"));
    const guided = getComputedStyle(folder).animationName === "guide";
    const before = screen.getBoundingClientRect();
    await click("#open-folder.next-action");
    const behind = screen.getBoundingClientRect();
    if (!element("#console-panel[inert]") ||
        (["x", "y", "width", "height"] as const).some(key => Math.abs(before[key] - behind[key]) > 1)) {
      throw new Error("Opening the menu changed the LCD position or left the console active");
    }
    if (guided && getComputedStyle(folder).animationPlayState !== "paused") {
      throw new Error("Opening the menu did not pause the Folder cue");
    }
    await action("starter.insert");
    await action("starter.load");
    await waitFor("loaded cartridge", () => element(".cartridge-slot.loaded:not(.reading)"));
    await waitFor("starter folder name", () => element(".starter-details input"));
    await action("starter.eject");
    // Review, decline, then insert the same ZIP again on each installed desktop.
    async function review(plugins: string[]) {
      await action("starter.insert");
      await action("starter.load");
      await waitFor("included plugins", () => element(".starter-plugins"));
      const listed = [...document.querySelectorAll(".starter-plugins li")].map(item => item.textContent);
      if (element(".starter-details input") || listed.join() !== plugins.join() ||
          document.activeElement?.textContent === t("starter.accept")) throw new Error("Incomplete plugin review");
    }
    const portfolio = ["entry-dates", "image-color", "media-covers", "site-logo"];
    await review(portfolio);
    await action("starter.eject");
    await review(portfolio);
    await action("starter.accept");
    await action("starter.choose");
    await waitFor("installed portfolio", () => element("#site-name:not([hidden])")?.textContent === "portfolio");
    await click("#settings");
    await action("guide.title");
    await click(".menu-list button");
    await waitFor("first poster", () => element(".site-guide")?.textContent?.includes("01 See America"));
    await action("guide.next");
    await waitFor("next guide page", () => element(".site-guide code")?.textContent === "Projets");
    await action("common.back");
    await action("common.back");
    await action("common.close");
    await click("#build");
    await waitFor("portfolio pages", () => element(".output-counts"));
    await action("common.close");
    await click("#open-folder");
    await review(["visual-novel"]);
    await action("starter.accept");
    await action("starter.choose");
    await waitFor("installed game", () => element("#site-name:not([hidden])")?.textContent === "game");
    await click("#settings");
    await action("guide.title");
    await click(".menu-list button");
    const ticket = getLocale() === "fr" ? "01 Le billet.txt" : "01 The ticket.txt";
    await waitFor("game guide", () => element(".site-guide")?.textContent?.includes(ticket));
    await action("common.back");
    await action("common.back");
    await action("common.close");
    await click("#build");
    await waitFor("game pages", () => element(".output-counts"));
    await action("common.close");
    await click("#open-folder");
    // Both ways in must find the same checkout. No network or desktop picker.
    await action("git.open");
    await action("git.existing");
    await waitFor("two Git sites", () => document.querySelectorAll(".menu-list button").length === 2);
    await click(".menu-list button");
    await waitFor("first Git site", () => element("#site-name:not([hidden])")?.textContent === "atelier");
    await click("#open-folder");
    await action("git.title");
    await action("git.switch");
    await click(".menu-list button:nth-child(2)");
    await waitFor("second Git site", () => element("#site-name:not([hidden])")?.textContent === "journal");
    await click("#open-folder");
    await action("folder.choose");
    await waitFor("selected Git folder", () => element(".menu-list button[aria-current]")?.textContent?.startsWith("journal"));
    await action("common.back");
    const { nightly, previousTutorials } = await host.getBootstrap();
    async function openTutorial() {
      const previous = previousTutorials[getLocale()];
      if (previous) {
        await action("folder.previousTutorial");
        await waitFor("earlier exercises", () => element("#site-name:not([hidden])")?.title === previous);
        await click("#open-folder");
      }
      await action("folder.tutorial");
    }
    await openTutorial();
    const mounted = () => element("#site-name:not([hidden])")?.textContent ===
      (getLocale() === "fr" ? "tutorial-fr" : "tutorial") && element("#dev.next-action");
    await waitFor("mounted site", mounted);
    const original = getLocale();
    await click("#settings");
    if (nightly) {
      await action("settings.updates");
      if (element(".output strong")?.textContent !== `Nightly ${nightly}` ||
          !element(".popup-actions")?.textContent?.includes(t("nightly.check"))) {
        throw new Error("The installed Nightly does not offer a manual update check");
      }
      await action("common.back");
    }
    await action("settings.language");
    await action(original === "fr" ? "settings.english" : "settings.french");
    await waitFor("language change", () => getLocale() !== original);
    await action("common.close");
    if (mounted()) throw new Error("Changing the console language replaced the open site");
    await click("#open-folder");
    await openTutorial();
    await waitFor("translated site", mounted);
    await click("#settings");
    await action("settings.music");
    await action("music.lofi");
    const level = await waitFor("music volume", () => document.querySelector<HTMLInputElement>(".music-volume input"));
    level.focus();
    const savedChoice = element('.menu-list button[aria-current="true"]');
    if (savedChoice?.textContent !== t("music.lofi")) {
      throw new Error("The current music choice was lost when the volume took focus");
    }
    level.value = "42";
    level.dispatchEvent(new Event("input"));
    level.dispatchEvent(new Event("change"));
    // A CI machine need not have speakers. Exercise the installed renderer
    // and decoder in its native webview without relying on autoplay.
    const offline = new OfflineAudioContext(1, 1, 44100);
    const chip = await renderMusicLoop(offline.sampleRate);
    const digital = await loadRecording(offline);
    for (const [buffer, passes] of [[chip, 1], [digital, 3]] as const) {
      if (Math.abs(buffer.duration - LOOP_SECONDS * passes) > 0.1 ||
          !buffer.getChannelData(0).some(sample => Math.abs(sample) > 0.01)) {
        throw new Error("Missing console music");
      }
    }
    const saved = (await host.getBootstrap()).audio;
    if (saved.music !== "lofi" || saved.volume !== 42) throw new Error("Music preference was not saved");
    await action("music.off");
    if (!element(".music-volume input:disabled")) throw new Error("Music volume is still active");
    await action("music.console");
    await action("common.back");
    await action("settings.site");
    await action("edit.site");
    const share = await waitFor("site sharing", () => document.querySelector<HTMLInputElement>("#site-settings [name=publicModel]"));
    if (share.checked || !element("#public-model-hint")?.textContent?.includes("webette.json")) {
      throw new Error("Site data must be private by default and the setting must explain what it shares");
    }
    await action("common.back");
    await action("edit.serve");
    const port = await waitFor("port", () => document.querySelector<HTMLInputElement>("#site-settings [name=port]"));
    port.value = "0";
    await action("edit.save");
    await waitFor("saved settings", () => element("#screen-popup .menu-list button"));
    await action("common.back");
    await action("common.close");

    async function checkOutput() {
      const counts = await waitFor("page count", () => element(".output-counts"));
      if (!Number.parseInt(counts.textContent ?? "")) throw new Error("Missing tutorial pages");
      if (element(".output details[open]")) throw new Error("The full path is visible on arrival");
      await click(".output summary");
      if (!element(".output details[open] code")?.textContent) throw new Error("Missing folder location");
      if (!counts.textContent?.includes(t("output.draft"))) throw new Error("Missing draft count");
    }
    await click("#build");
    await checkOutput();
    await action("common.close");
    await pressTest(false);
    await click("#open-website.next-action");
    await waitFor("browser", () => element("#open-website:not([aria-busy])"));
    await click("#open-folder");
    await waitFor("file explorer", () => element("#open-folder:not([aria-busy])"));
    await click("#settings");
    await action("settings.logs");
    await waitFor("live activity", () => element(".journal ol li"));
    await action("common.back");
    await action("common.close");
    await pressTest(true);
    await waitFor("stopped preview", () => element("#dev.next-action"));
    if (element("#dev.btn-glow")) throw new Error("Test light stayed on after Stop");
    await click("#build");
    await checkOutput();
    await action("output.host");
    if (document.querySelectorAll(".menu-list button").length !== 2) throw new Error("Unexpected publishing action");
    await action("host.remote");
    const field = (name: string) => document.querySelector<HTMLInputElement>(`.hosting input[name=${name}]`)!;
    field("alias").value = "offline";
    field("domain").value = "example.test";
    await action("host.review");
    const transfer = await waitFor("publication review", () => element(".transfer-review"));
    if (!transfer.textContent?.includes("example.test") || !transfer.textContent.includes("_public") ||
        document.activeElement?.textContent === t("host.publish")) throw new Error("Incomplete publication review");
    await action("common.cancel");
    await click("#host");
    await action("host.previousMenu");
    await action("common.back");
    await action("common.close");
    await host.reportCheck({ ok: true });
  } catch (error) {
    await host.reportCheck({ ok: false, error: String(error) });
  }
}
