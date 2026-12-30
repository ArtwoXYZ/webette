## Plugins

### A table of contents for a long page

In the Playground, find a page with several headings. Add an empty file called `toc.webt` to its folder. The plugin in `_plugins/toc` turns those headings into a list of links. Add a heading and a new link appears.

### Let readers subscribe to your blog

[The RSS plugin](https://hub.webette.org/plugins/rss/) writes a file called `feed.xml`. Readers can subscribe to it to get new posts in a feed reader.

### Write your own plugin

The `shout` function in this example turns “Hello” into “HELLO”. Put the JavaScript in `_plugins/shout/shout.js` to use it in a template. [Find out where to put the file and how to enable your plugin](https://doc.webette.org/reference/write-a-plugin/). Plugins run on your computer. Only install ones you trust.
