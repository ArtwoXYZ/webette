// A translation has the same path under fr/. Keep the choice in the URL.
const route = ({ data }) => data.root.entry?.route ?? "/";
const french = options => route(options).startsWith("/fr/");

export default {
  pluginId: "languages",
  extendTemplates(hb) {
    hb.registerHelper("say", (en, fr, options) => french(options) ? fr : en);
    hb.registerHelper("address", (language, options) =>
      (language === "fr" ? "/fr" : "") + route(options).replace(/^\/fr\//, "/"));
    hb.registerHelper("home", options => ["/", "/fr/"].includes(route(options)));
    hb.registerHelper("errorPage", options => ["not-found", "access-forbidden"].includes(options.data.root.layoutName));
    // Include the names people can see in their own folder or configuration.
    hb.registerHelper("topicTerms", entry => {
      const terms = new Set([entry.name, entry.description]);
      for (const block of entry.blocks) {
        if (block.type !== "markdown") continue;
        for (const [, value] of block.content.raw.matchAll(/`([\w.-]+)`/g)) terms.add(value);
      }
      return [...terms].join(" ");
    });
    hb.registerHelper("sections", options => {
      const match = french(options) ? /^\/fr\/[^/]+\/$/ : /^\/(?!fr\/)[^/]+\/$/;
      const root = options.data.root;
      return (root.model?.collections ?? root.collections ?? []).filter(folder => !folder.isUnlisted && match.test(folder.route));
    });
  },
};
