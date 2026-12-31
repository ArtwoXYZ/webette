# Open a site from Git

A Git repository holds project files and their history. The [webette console](/reference/glossary/#console) can copy a repository to your computer and fetch changes later.

You can close webette and keep editing your files offline.

If you already have a folder and just want to see the site, choose **Folder → Choose a folder…**. To follow repository changes in the app, [install Git](https://git-scm.com/install/) and restart webette.

> [!NOTE]
> **Moving to a new computer?** Git keeps the history of the files it tracks. If the repository excludes `_public`, webette’s automatic dates stay on the old computer. To keep them, stop the old preview. With the same sources on the new computer, [transfer the entire `_public/_model` folder privately](/reference/model-and-history/#move-to-another-computer) before you first press **Test** or **Build**.

## Open a local copy

In **Folder → Open from Git…**, choose **Local repository…**. Select your copy of the repository.

If webette finds several sites, select the folder for the one you want. You keep your files and current branch.

## Clone a repository

For a private repository, set up access in Git. Check the SSH host identity and load your key into the SSH agent if needed. Keep passwords and tokens out of the address.

1. On Tangled, GitHub, GitLab, Codeberg or your Git server, copy the HTTPS or SSH clone address. For an example, [open the webette sites](#open-the-webette-sites).
2. Paste the address into **Folder → Open from Git…**. Leave **Branch** empty for the default branch, or type the name of the one you follow.
3. Check **New folder**. Press **Choose location…** and select the parent folder. If the name is taken, [open the local copy](#open-a-local-copy) or choose a new name.
4. Select the site. Review its configuration and plugins before pressing **Test → Website**. They can run code on your computer.

## Open the webette sites

To see the source of the manual you’re reading, use this clone address and the `main` branch.

```text
https://tangled.org/artwo.xyz/webette
```

Open **websites** in the site list. Choose **documentation** for the manual, **webette.org** for the website or **hub.webette.org** for the catalogue. One copy holds all three.

After pressing **Stop**, choose **Folder → Git repository → Choose another site** to switch. **Folder → Recent folders** also brings you back to sites you’ve already opened.

## Get changes

1. On the computer where you edited the site, commit and push your work using your usual Git client.
2. On the other computer, stop the preview. Choose **Folder → Git repository → Check for changes**.
3. Review the branch and expand the file list. The update covers **the entire repository**, including other sites in it. **Cancel** leaves your working files untouched.
4. Press **Update folder**, then **Test**. Check the sentence or image you edited.

This updates your local copy. To update the site visitors see, [publish it](/cookbook/publish-a-folder/#prepare-a-copy).

## If a site is missing or Git stops

- **No site detected**. webette looks for tracked `webette.config.ts` files without running them. Check your branch and whether Git tracks the file. **Use as site** opens the selected folder as it stands. If there’s no configuration, the engine uses the [default paths](/reference/tool-configuration/). For example, it looks in `templates` for the theme. It won’t create the theme or the configuration.
- **Local changes**. Commit your changes using your Git client. The webette console can update your copy when the incoming revisions follow directly from yours.
- **Both copies changed**. If each side has its own new commit, keep both copies. In your Git client, fetch the remote commits (`fetch`), combine both histories (`merge`) and review any files Git asks you to resolve. Once the merge is complete, push it and [update the other computer](#get-changes).
- **Generated files in the list**. If you maintain the repository, add these lines to `.gitignore`. They apply to new files. You can track `webette.settings.json` to share the site settings between computers.

```text
_public/
.webette/
```
