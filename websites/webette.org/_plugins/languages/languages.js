// Keep related pages together. The language switch works without JavaScript.
const pairs = [
  { en: "/", fr: "/fr/" },
  { en: "/features/", fr: "/fr/fonctionnalites/" },
  { en: "/how-webette-is-made/", fr: "/fr/fabrication/" },
];

export default {
  pluginId: "languages",
  extendTemplates(hb) {
    hb.registerHelper("say", (en, fr, { data }) =>
      data.root.collection?.slug === "fr" ? fr : en);
    hb.registerHelper("address", (language, { data }) => {
      const current = data.root.entry?.route;
      return pairs.find(page => page.fr === current || page.en === current)?.[language];
    });
  },
};
