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
    hb.registerHelper("sectionId", folder => folder.routeSlug ?? folder.slug);
    hb.registerHelper("demoLabel", (slug, options) => {
      if (slug === "portfolio") return french(options) ? "Visiter Mica" : "Explore Mica";
      if (slug === "game") return french(options) ? "Jouer à La Ligne de nuit" : "Play The Night Line";
    });
    hb.registerHelper("sections", options => {
      const match = french(options) ? /^\/fr\/[^/]+\/$/ : /^\/(?!fr\/)[^/]+\/$/;
      const root = options.data.root;
      return (root.model?.collections ?? root.collections ?? []).filter(folder => !folder.isUnlisted && match.test(folder.route));
    });
  },
};
