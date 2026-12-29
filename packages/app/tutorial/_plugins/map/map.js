/** Two pages that share the site's wrapper but have no entry folder of their own. */
export default {
  pluginId: "map",
  onInit(ctx) {
    ctx.addReservedRoute("map");
  },
  async onGeneratePages(site, ctx) {
    for (const [route, name, layoutName] of [
      ["/map/", "Tutorial map", "map"],
      ["/map/checklist/", "Before you publish", "checklist"],
    ]) {
      await ctx.renderPage({ route, layoutName, context: { entry: { name, route } } });
    }
  },
};
