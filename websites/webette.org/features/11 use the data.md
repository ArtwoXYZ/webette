## Working with other tools

### Add search to a site

Press **Build** and open `_public/_model`. Each page has a JSON file. Your script can read the titles and addresses to build a search index. Keep `_model` on your computer.

### Build from a script

Run `webette build` in the site folder. To control the preview as well, run `webette api` to start the local service the console uses.

### Find out why a build failed

Open **Settings → Activity log** in the console. A script can read the same events in `.webette/logs.jsonl`, one per line.
