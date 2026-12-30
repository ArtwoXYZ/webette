## Before you publish

### Keep a post in draft

Create an empty file called `draft.webt` in the post’s folder. You can read the draft in the preview and publish the rest of the site. Remove the file when the post is ready.

### Check the page on your phone

By default, only your computer can open the preview. On a trusted network, run `webette serve --share --no-include-drafts` in a terminal. Other devices on that network can now open the site with drafts hidden.

### Continue on another computer

If you use Git, push your edits with your usual Git client. On the other computer, [open the repository in webette](https://doc.webette.org/cookbook/open-from-git/). One local copy works for all the sites in that repository.
