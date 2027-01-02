# Sites in Git repositories

**Folder → Open from Git…** · [Install Git](https://git-scm.com/install/) and restart webette.

## Open a local copy

Choose **Local repository…**, then the repository folder. webette keeps your current branch and files. If it finds several sites, select one.

## Clone a repository

| Field | Value |
| --- | --- |
| Address | HTTPS or SSH clone URL without passwords or tokens |
| Branch | Leave blank for the default branch or enter the exact branch name |
| New folder | Unused folder name under the parent folder |
| Choose location… | Parent folder of the new copy |

Private repositories use Git’s configured credentials. For SSH, check the host identity and load your key into the SSH agent if needed.

> [!WARNING]
> Review the repository’s configuration and plugins before **Test** or **Build**. Their code runs on your computer.

## Multiple sites in one repository

**Stop → Folder → Git repository → Choose another site**

The webette repository includes the three project sites on the `main` branch.

```text
https://tangled.org/artwo.xyz/webette
```

| Site | Folder |
| --- | --- |
| Manual | `websites/documentation` |
| webette.org | `websites/webette.org` |
| Catalogue | `websites/hub.webette.org` |

## Get changes

1. **Stop → Folder → Git repository → Check for changes**.
2. Review the branch and files. An update affects the **entire repository**.
3. Choose **Update folder** to apply the changes or **Cancel** to keep your files.

The console accepts updates that follow directly from your revision. Use your Git tool to commit and push changes. [Publishing](/cookbook/publishing/) is a separate operation.

## Troubleshooting

| Problem | Check |
| --- | --- |
| No site detected | Branch and whether Git tracks `webette.config.ts`. **Use as site** opens the folder as it stands |
| Local changes | Commit the changes in Git before updating |
| Divergent histories | Fetch and merge in your Git tool, then push the result |

### Ignored files

**`.gitignore`**

```text
_public/
.webette/
```

These lines apply to untracked files. You can share `webette.settings.json` across computers. To keep automatic dates, privately copy the [local model](/reference/model-and-history/) before the first build on the new computer.
