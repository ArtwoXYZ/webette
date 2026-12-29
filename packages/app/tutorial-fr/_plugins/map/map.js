/** Deux pages qui reprennent le cadre du site et se passent de dossier. */
export default {
  pluginId: "map",
  onInit(ctx) {
    ctx.addReservedRoute("map");
  },
  async onGeneratePages(site, ctx) {
    for (const [route, name, layoutName] of [
      ["/map/", "Plan du tutoriel", "map"],
      ["/map/checklist/", "Avant de publier", "checklist"],
    ]) {
      await ctx.renderPage({ route, layoutName, context: { entry: { name, route } } });
    }
  },
};
