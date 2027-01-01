# Publish with webette

Stop the preview, choose **Build** and check the files in `_public/`
or your configured output folder. You can upload everything inside this
folder with your host's usual tool. Put `index.html` at the top of the
public directory. Keep the original site folder and its journal for your
next edit.

Build an older site once before uploading it. Its old output may still
contain a draft or a working model. The first successful build preserves
the old `_model/` in `.webette/previous-model/` and keeps the new model in
`.webette/build/model/`. If you configured `logging.dirName`, look there
instead of `.webette/`.

## Optional desktop transfer

**Publish via SFTP…** and **Previous version…** work with a server set up
for webette. The desktop uses the OpenSSH programs `ssh` and `sftp` on
your computer. The server needs OpenSSH SFTP with symbolic links and
POSIX rename. The app runs no shell commands on the server.

### Set up one site

1. Ask the administrator for a dedicated publishing account, restricted
   to SFTP, with a writable `sites` directory under its starting directory.
   Use a key, disable forwarding and keep web server configuration and
   certificates out of its reach. Only trusted authors should have access.
   Use separate accounts and directories for unrelated publishers.
2. On the server, from that starting directory, have the administrator
   run [init-host.sh](../scripts/init-host.sh) as the publishing account
   once per domain. For example, `sh /path/to/init-host.sh example.org`.
   Use the lowercase domain, without a scheme, port or path. The script
   creates an empty first version and refuses to replace an existing site.
   It leaves the web server and DNS alone.
3. On the desktop, add a dedicated alias to your OpenSSH configuration.
   Here is an example for `~/.ssh/config`. Substitute your server details.

```sshconfig
Host webette
    HostName files.example.org
    User publisher
    IdentityFile ~/.ssh/webette
    IdentitiesOnly yes
```

4. Verify the server key fingerprint with its administrator before
   accepting it with `sftp webette`. Check that `ls sites/example.org/current`
   shows `manifest.json` and `site`. Exit with `bye`. If the key needs a
   passphrase, unlock it in your SSH agent. The application requires an
   already known host and a non-interactive login. It rejects the account
   names `root`, `0` and `Administrator`. The administrator must still
   check the actual permissions.
5. In webette, check the public URL and build the site. Open **Publish →
   Publish via SFTP…**, enter `webette` and `example.org`, then choose
   **Check changes**. Inspect the output folder, destination, file counts
   and examples. Choose **Cancel** to leave the server alone, or **Publish**
   to send the files you reviewed. A review expires after ten minutes.
   To include later edits, cancel, build again and start another review.

6. Have your administrator serve only `sites/example.org/current/site/`
   over HTTPS. A [Caddy example](websites.md#serving-with-caddy) uses a
   read-only mount of the parent directory. Verify the live home page,
   a link, a picture and a missing page. Check that `/_model/site.json`
   and the private manifest are inaccessible.

## How versions work

```text
sites/example.org/
  current -> releases/<version>
  releases/
    <version>/
      manifest.json
      site/
        index.html
        ...
```

**Check changes** reads the active manifest. This file contains version
identifiers, relative paths and SHA-256 file hashes. It is an inventory
of the uploaded copy, so never edit a version in place.

On macOS and Linux, webette prepares the visitor files with mode `0644`
and their directories with `0755` inside a private temporary directory.
The source files keep their permissions. The SFTP server can restrict
those modes further. Check that the web server can read the uploaded
files and traverse their parent directories.

**Check changes** verifies the folder and the SHA-256 hashes recorded in
`.webette/build/files.json` before connecting. A changed, missing or added page or
asset requires a new build. Finder and Explorer metadata stays local. The app keeps the reviewed files in a private
temporary folder and checks them again when you confirm. It never runs
the site or its plugins during the transfer. The sitemap and all page dates
remain exactly as built.

**Publish** reserves the site with a `publish-lock` directory, checks
the active manifest again, uploads a complete new folder and verifies
its manifest and home page are present. It replaces the `current` link
in a single rename. A failed transfer leaves the old site active. If the
connection fails during the switch, check the active link and the site
before retrying. An upload has six minutes to finish. For a larger site,
use your usual transfer tool with the finished build and a separate document root.

**Previous version…** follows the recorded previous version. Check
the target and choose **Restore** to switch back. The empty initial
version is never offered. The site folder on your computer stays as it
was. Restoring a version does not recover the source files.

- Allow space for several full copies. No remote version is removed
  automatically. Back up the source separately. Keep the current version
  and at least the previous version. Review older folders with the
  administrator before removing them.
- If an interruption leaves `publish-lock` behind, the administrator
  should first confirm nobody is uploading. Check `current` and any
  incomplete release, then remove only the empty lock directory. A
  `next-…` link can be left by an interrupted switch.

See the OpenSSH manuals for [client configuration](https://man.openbsd.org/ssh_config)
and [SFTP](https://man.openbsd.org/sftp), and [what webette opens and writes](privacy.md#publish).
