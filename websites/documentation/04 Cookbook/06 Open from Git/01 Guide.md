# Open from Git

A repository keeps a history of your files. webette works with a copy on your computer. You can close the app, disconnect and carry on editing that folder.

## Make the first copy

Install [Git](https://git-scm.com/downloads) and restart the desktop app. You only need Git for this option. If you already have the files, use **Folder → Choose a folder…**.

1. Copy the HTTPS or SSH clone address from Tangled, GitHub, GitLab, Codeberg or your own Git server.
2. Choose **Folder → Open from Git…**. Paste the address. Leave **Branch** empty to use the default branch, or type the one you want.
3. Check the name under **New folder** and click **Choose location…**. Pick a parent folder. webette will create the new folder inside it and leave existing copies alone.
4. Select the site. Press **Test**, then **Website** to see it in the browser.

Only use repositories you trust. webette looks for files named `webette.config.ts` in Git without running them. The configuration and plugins can run code on your computer when you use the site. Check changes to these files before testing.

For a private repository, set up access with your usual Git client first. For SSH, check the host key and make sure your key is available to the SSH agent. Keep passwords and tokens out of the address.

## Open the three webette sites

Paste `https://tangled.org/artwo.xyz/webette` and leave **Branch** empty. The default branch, `main`, holds the files used to publish the sites. Choose **websites**. Open **webette.org** for the home page, **hub.webette.org** for the catalogue, or **documentation** for this manual.

Press **Stop** before switching. Choose **Folder → Git repository → Choose another site**. You only need one copy of the repository. **Folder → Recent folders** remembers the individual sites.

## Get changes from another computer

1. Save your edits in Git and push them from the computer where you made them.
2. On this computer, stop the preview. Choose **Folder → Git repository → Check for changes**.
3. Check the branch, the two revisions and the file list. The update covers the **entire repository**, including other sites in it. Cancel to leave the working files as they are.
4. Choose **Update folder**, then **Test**.

If you have local changes, expand **Local changes** to see which files need attention. Save your work in Git first. If the two computers have different commits, reconcile them in your Git client. webette only advances along the same history.

When you maintain the repository, keep generated folders like `_public/` and `.webette/` out of Git. Add them to `.gitignore`. The console saves changes to site settings in `webette.settings.json`. Include it if you want to share those settings.

webette never commits or pushes your edits. To change the site that visitors see, follow [Publish a folder](/cookbook/publish-a-folder/).
