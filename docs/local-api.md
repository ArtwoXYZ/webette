# Local API

`webette api` starts a small HTTP server that lets another program drive the
engine: the desktop app, or a script. It listens on `127.0.0.1` only (default
port 4177, `--port <n>` to change it) and handles one active site at a time.

Code: `packages/engine/src/core/api.ts`.

## Responses

Every endpoint except the log stream answers in JSON:

- success: `{ "ok": true, "data": ... }`
- failure: `{ "ok": false, "code": "...", "error": "..." }`

`code` is stable and meant for programs (`ApiErrorCode` lists them all).
`error` is an English message for debugging.

A failed preview can also return a `problem`. For a completed build that
failed, look in `data.problem`. Use its `kind` to offer a specific fix in
the user's language. Keep the error message available for other failures.

| Kind | Fields |
| --- | --- |
| `missingTemplates` | `path` of the missing folder, relative to the site |
| `template` | `template` file and, when known, `line` (starting at 1) |
| `busyPort` | Requested `port` number |
| `afterBuild` | `pluginId` of the plugin whose final action failed after the site was saved |

## Endpoints

| Endpoint | What it does |
| --- | --- |
| `GET /status` | Engine version, active site, running serve, last build summary. |
| `POST /settings` | Read site settings, save changes or undo the last save. |
| `POST /build` | Builds a site and answers once the build is over. Body: `{ "rootDir": "...", "options": { ... } }`. |
| `POST /serve` | Starts the dev server on a site. Same body as `/build`. |
| `POST /stop` | Stops the running serve. |
| `GET /logs?since=<cursor>` | Log entries written since the cursor (polling). |
| `GET /logs/stream` | Log entries as they are written (live stream). |

The active site is the last one given to `/build` or `/serve`. Both log
endpoints read its log file, `<site>/<logging.dirName>/logs.jsonl`
(see [Logging](../websites/documentation/03%20Reference/12%20Logging/01%20Guide.md)).

## Site settings

Send `{ "rootDir": "/path/to/site" }` to `POST /settings` to read the
editable `values`, saved `overrides`, available `layouts`, a `revision` and
`canUndo`. The console uses the same endpoint to save. For example, with
the revision returned by the first call,

```json
{
  "rootDir": "/path/to/site",
  "edit": {
    "revision": "41bc",
    "changes": { "site": { "title": "Field notes" }, "serve": { "port": 0 } }
  }
}
```

A successful save returns the new settings and revision. To inherit a field
again, send `null` for it. To revert the last save, send
`"edit": { "revision": "…", "undo": true }`. A changed revision returns
`409 settings_changed`. Read again before editing. Invalid settings return
`400 invalid_settings`.

| Section | Editable fields |
| --- | --- |
| site | title, author, lang, url (HTTP or HTTPS), publicModel (boolean) |
| templates | layout and index from the site's layout folder |
| build | generateIndex, prettyPrint, protectAssets, writeHtaccess, writeNginxSample |
| serve | port (0 selects a free port), includeDrafts |
| markdown | treatTxtAsMarkdown, headingShift (−5 to 5) |
| images | format (webp, png, avif, jpeg), quality (1–100), reencodeDefault |

The next build or preview reads these settings. Restart an open preview
to change ports. A build for publication always excludes drafts.

## Logs: polling

`GET /logs?since=<cursor>` returns `{ entries, cursor, reset }`.

- `entries`: the log entries, as persisted in `logs.jsonl`.
- `cursor`: a byte offset in the log file. Send it back as `since` to get only
  what came after. `since` defaults to `0`, the top of the file.
- `reset`: `true` when the file became shorter than `since` (it was deleted or
  recreated); the entries then start again from the top.

It fails with `no_active_site` until a first `/build` or `/serve`.

## Logs: live stream

`GET /logs/stream` keeps the connection open and sends
[server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events).
It reads the same file as the polling endpoint, so both give the same entries
and the same cursors. Polling keeps working next to it.

```
id: 164
event: log
data: {"timestamp":"...","level":"info","scope":"webette.api.serve.serve","messageKey":"serve.initialBuild","params":{...}}
```

- `log`: one log entry. Its `id` is the cursor right after that entry, usable
  as `since` on either endpoint.
- `reset`: what was received so far no longer continues, either because
  another site became active or because the log file was recreated.
  `data` is `{ "site": "<rootDir>" }`. It carries no `id`.

Where the stream starts:

- without `since`, only entries written after the connection are sent;
- with `?since=<cursor>`, the entries after that cursor are sent first, then
  the live ones. `since=0` replays the whole file;
- an `EventSource` that reconnects sends its last `id` back in the
  `Last-Event-ID` header, which is read as `since`: nothing is lost in between.

The stream can be opened before any site is active. It then waits, and starts
with the first entry of the `/build` or `/serve` that makes a site active.
This is the way to follow a build from its first line, since `POST /build`
only answers at the end.

```
curl -N http://127.0.0.1:4177/logs/stream
```

The engine looks at the log file four times a second, so an entry shows up a
fraction of a second after it is written. During the heavy steps of a build
the entries can arrive in groups.

## Options and build results

The two commands accept boolean flags for `verbose`, `prettyPrint`, `generateIndex`,
`protectAssets`, `writeHtaccess` and `writeNginxSample`. Build also takes
`readContent` and `exportModel: { only: true }`. Serve takes `share` (off by
default), `includeDrafts` and a port from 0 to 65535. Port 0 picks a free port.
Unknown options and wrong types return `invalid_options` (400). A second write
while another command is in progress returns 409. Stop the preview before building.

Build always excludes drafts. A successful response includes `data.outputDir`
and `data.exportDir`. These point to the finished site and its private
model (by default `_public/` and `.webette/build/model/`). With
`readContent: false` or `exportModel: { only: true }`, `outputDir` is
`null` and `exportDir` points to `.webette/export/`. Both options leave
the last full build intact. Failed builds omit both paths.

Serve uses a temporary folder, includes drafts by default and logs
`serve.rendered`. It keeps the same site's `lastBuild` summary intact.
Stop removes the temporary pages and model.

Check `data.ok` on a build response. A completed request can report a failed
build, with details in `data.errors`. The last build belongs to the active site.
Switching sites clears it. Successful builds return `data.report.pages` and
`data.report.draftsSkipped`. The page count includes entries, the home page,
collection indexes, tag pages and pages rendered by plugins. It excludes
error pages, protected directories and indexes disabled in the settings.
The `build.success` log entry carries both counts along with `first`,
`entries`, `added` and `removed`. Changes compare entry
paths with the previous model. Generated pages and index folders do not count as
new entries. `build.failed` or `serve.rebuildError` reports a failed render.
An unreadable log sends an `unavailable` event before closing the stream. A
client can reconnect with its last cursor.
