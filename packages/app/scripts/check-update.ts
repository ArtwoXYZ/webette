/** Entry point for the disposable installation used by the release check. */
import { Updater, Utils } from "electrobun/main";
import { nightlyUpdates } from "../src/bun/nightly";

const result = process.env.WEBETTE_APP_SELF_CHECK;
if (!result) {
  // Setup can open the installed app before the check starts.
  Utils.quit();
} else {
  try {
    const updates = await nightlyUpdates(Updater, async () => false);
    if (updates?.edition !== "2000.01.01.1") throw new Error("Expected the disposable Nightly.");
    const offer = await updates.run("check");
    if (offer.status !== "available") throw new Error(`Checking for updates returned ${offer.status}.`);
    console.log(`Downloading Nightly ${offer.edition}`);
    const download = await updates.run("download");
    if (download.status !== "ready") throw new Error(`Download returned ${download.status}.`);
    const { hash, version } = Updater.updateInfo();
    const folder = await Updater.appDataFolder();
    await Bun.write(result + ".update", JSON.stringify({ folder, version, hash }));
    const restart = await updates.run("restart");
    if (restart.status !== "restarting") throw new Error(`Restart returned ${restart.status}.`);
  } catch (error) {
    await Bun.write(result, JSON.stringify({ error: String(error), status: Updater.updateInfo().error }));
    Utils.quit();
  }
}
