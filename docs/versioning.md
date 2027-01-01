# **webette Versioning Guide**

The engine and the desktop app share a date-based version.
The [project websites](websites.md) are published separately from `main`.

Use `<YYYY>.<M>.<increment>`, for example `2026.10.0`.

---

## **1. Components of the Version Number**

### **Year and month (`YYYY.M`)**

When the release happened.

- `YYYY` → year
- `M` → month, without a leading zero (`1` to `12`)

### **Increment (`.0`, `.1`, `.2`, …)**

A counter for the releases of the same month.
It starts at `0` and has no upper limit.

---

## **2. Examples**

```
2026.10.0   → First release of October 2026
2026.10.1   → Follow-up release: fixes or additions
2026.10.14  → As many as the month needs
2027.1.0    → New month, counter resets
```

Versions sort naturally and are read at a glance.

---

## **3. Why This Model?**

- **Readable:** anyone knows _when_ a version came out, developer or not.
- **Flexible:** no need to classify a change as major, minor or patch.
- **Honest:** webette grows step by step; a date does not promise more
  compatibility than the project can guarantee.
- **Plain:** the version is written the same way everywhere, and every tool
  accepts it as is.

A version number does not announce a new chapter of the project. When webette
reaches one (the beta, a new foundation), the release notes say it in words.

---

## **4. Where the Version Lives**

The same three numbers everywhere:

| Place | Form |
| --- | --- |
| `package.json` | `2026.10.0` |
| Git tag, changelog, app and CLI | `v2026.10.0` |

`packages/engine/package.json` is the reference. `packages/app/package.json`
always carries the same version: the engine and the app are released together.

The version in `package.json` is the one of the latest release, or of the
release being prepared.

---

## **5. Preparing a Release**

`CHANGELOG.md` is the single source for release notes. During development,
record changes to the engine and desktop app under `## Unreleased`,
following the conventions in [CONTRIBUTING.md](../CONTRIBUTING.md).

1. Choose the version: the current month, with the next free increment.
2. Set it in `packages/engine/package.json` and `packages/app/package.json`.
3. In `CHANGELOG.md`, rename `## Unreleased` to the version
   (`## v2026.10.0`) and add a new empty `## Unreleased` above it. Review the
   entries against the previous release: drop fixes for problems that never
   shipped, merge duplicates.
4. Run `bun run typecheck`, `bun run test:release` and
   `bun run check:tutorial`. Check the release notes with
   `bun run release:notes v2026.10.0`, substituting the chosen version.
5. Merge these changes into `dev`, then fast-forward `main` to the reviewed commit.
6. From `main`, create an annotated tag whose message is the release notes,
   and push it:

   ```
   bun run release:notes v2026.10.0 > /tmp/notes.md
   git tag -a v2026.10.0 -F /tmp/notes.md
   git push origin v2026.10.0
   ```

   `release:notes` refuses a tag that does not match `package.json`, entries
   left under `Unreleased`, or an empty section.
7. The tag starts the release pipeline (`.tangled/workflows/release.yml`),
   which runs the checks again on the tagged commit.
8. Push `main` and the tag to the GitHub mirror, which builds the desktop app
   for the three systems and publishes them as a GitHub release, with the
   notes of the version:

   ```
   git push github main v2026.10.0
   ```

   Before publishing, each build is installed on its system, started, and
   builds its tutorial site (`bun run check:app`): a release only appears if
   all three pass.

Both hosts open on `main`. The branch can move between releases.
An ordinary push to `main` leaves the installers and the Nightly feed alone.
On the mirror, a `v*` tag triggers the official build. Nightly builds are
started manually.

Never move a tag or reuse a version that was published.

---

## **6. Desktop App Builds**

webette lives on Tangled, whose pipelines only run on Linux, and Electrobun
only builds for the system it runs on. A mirror on GitHub
(`github.com/ArtwoXYZ/webette`) lends the missing machines: its only job is
`.github/workflows/release.yml`, and its releases hold the downloads.

```
git remote add github https://github.com/ArtwoXYZ/webette.git
```

Each release carries one installer per system:

| System | File | What it is |
| --- | --- | --- |
| Linux | `webette-v2026.10.0-linux-x64.tar.gz` | An installer to unpack and run |
| macOS | `webette-v2026.10.0-macos-arm64.dmg` | A disk image |
| Windows | `webette-v2026.10.0-windows-x64.zip` | A zip holding the setup program |

- `bun run package:app` builds the installer of the current system into
  `packages/app/artifacts/`, then `bun run check:app` installs it as a person
  would. With a temporary profile, the installed console opens its tutorial,
  sets a free port, builds, previews a draft, reads the activity log, stops,
  builds again and reviews the publication offline.
  The build machine needs Git. The check opens a temporary repository
  and switches between two sites in the installed app, offline.
  It fetches the page requested by Website and checks the path passed
  by Folder. It leaves the external browser and file manager closed.
  The workflow runs both commands on each system. Use a build machine,
  as the installer itself writes into the current user's folders.
- The Linux app needs WebKitGTK and the AppIndicator library from the system
  (`libwebkit2gtk-4.1-0` and `libayatana-appindicator3-1` on Debian and
  Ubuntu); the release notes should say so.
- The builds are not signed. macOS and Windows warn before the first launch
  of each downloaded version; the release notes should say how to get past it.
- To test all three installers without creating a draft, start the workflow on a branch with the `checks_only` input set to true.
- To try the builds without releasing, start the workflow by hand on a branch
  pushed to the mirror (`gh workflow run release.yml --ref <branch> --repo
  ArtwoXYZ/webette`): it publishes a draft release named `test-<run>`, only
  visible to the owner. Delete it once tried
  (`gh release delete test-<run> --repo ArtwoXYZ/webette`).

### Webette Nightly

The [Nightly prerelease](https://github.com/ArtwoXYZ/webette/releases/tag/nightly)
is for hands-on tests. Its builds are started by hand. The console shows
the Paris date followed by the edition for that day. `Nightly 2026.12.29.2`
is the second edition published on 29 December 2026. Compact windows
shorten Nightly to N. The workflow reads the last public Nightly manifest
once before starting the three builds. Checks and retries use the same
next number until publication. Each package keeps the engine version
and adds a suffix such as `-nightly.20261229.2`.

On a branch of the mirror, run the three installer checks without publishing.

```sh
gh workflow run release.yml --repo ArtwoXYZ/webette --ref <branch> -f nightly=true -f checks_only=true
```

For a local test, set `WEBETTE_NIGHTLY` to the same date and edition for
`package:app` and `check:app`. The latter runs the installer, so use a
disposable account. It checks the build number and opens the update panel
offline. The browser preview has no update menu.

After publishing, check the public feed on the same three systems.

```sh
gh workflow run release.yml --repo ArtwoXYZ/webette --ref <branch> -f check_update=true
```

This installs a test-only Nightly dated 1 January 2000 on each runner.
It checks for the public edition, downloads it and restarts. The new app
must acknowledge the expected version and hash. The workflow discards
the test installers and skips publication.

Nightly has its own identifier, `org.webette.desktop.nightly`, and uses
Electrobun’s default channel under that identifier. The names beginning
with `stable-` are internal to its [update protocol](https://docs.electrobun.dev/electrobun/guides/updates/).
Keep these filenames intact. The three `webette-nightly-*` installers
are the files for people to download.

Write the release title and notes in English, including the installation
steps and menu labels. Put the three installer links first. Link to the
[manual](https://doc.webette.org/) for longer instructions. For Git
examples, leave **Branch** empty to use `main`. A wording fix only needs
an edit to the existing release description. Keep its assets and tag intact.

Only publish after all three installer checks pass for the same commit.
Use the fixed `nightly` prerelease on the mirror. Keep its tag in place,
record the source commit and run in the notes and retain the previous
artifacts for recovery. Only promote the next edition for the current
day. Upload the update archives and checksums before
the matching `*-update.json` files. Never mark this prerelease as latest.
A fix for a bad build gets a new edition.
