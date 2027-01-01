/**
 * Build phase 6: model export, rendering, and finalization.
 *
 * Exports model, builds icons, prepares templates, renders all pages
 * (entries, tags, plugin pages), writes sitemap,
 * writes server files, protects asset dirs.
 */

import { createTemplateRenderer } from '../templates/engine'
import { writeSitemap } from '../sitemap'
import { runOnGeneratePages } from '../../plugins/runner'
import { writeModelExport } from '../export/write-model'
import { publicModel } from '../export/public-model'
import { formatHtml as formatHtmlFs } from './utils/html'
import { buildIcons } from './utils/icons'
import { renderSite } from './utils/render'
import { renderTagPages } from './utils/tag-pages'
import { collectSiteTags, tagSlugs } from '../tag-filter'
import { createRenderPage, type RenderPage } from './utils/render-synthetic-page'
import { collectProtectedDirs } from './utils/prune'
import { protectAssetDirs } from './utils/protect-assets'
import { writeRootHtaccessFile } from './utils/server-files'
import type { BuildConfig, PluginResult, TransformResult } from './types'

export async function renderAndFinalize(
  config: BuildConfig,
  pluginResult: PluginResult,
  transformResult: TransformResult,
) {
  const {
    rootDir,
    scoped,
    toolEnv,
    writeIfChanged,
    pluginExpected,
    buildTime,
    prettyPrint,
    includeDrafts,
    generateIndex,
    protectAssets,
    writeHtaccess,
    templates,
    siteTemplatesRoot,
    templatesCustom,
    layoutPartialName,
    notFoundLayoutName,
    accessForbiddenLayoutName,
    assetsBase,
    outputDir,
    exportModel,
    tagsConfig,
  } = config
  const { plugins, pluginContextBase } = pluginResult
  const { finalSite, liveReloadScript } = transformResult
  const exportDir = exportModel.dir

  scoped.debug('build.exportModel.start', { path: exportDir })
  await writeModelExport({ exportDir, site: finalSite, logger: scoped })

  if (exportModel.only) return { pages: 0, sitemap: [], shared: undefined }

  const iconsResult = await buildIcons({
    preview: config.preview,
    rootDir,
    outputDir,
    site: finalSite,
    logger: scoped.child('icons'),
    registerExpectedOutput: pluginExpected.addExpectedOutput,
  })

  const templateRenderer = await createTemplateRenderer({
    rootDir,
    defaultWrapperName: templates.default.wrapper,
    defaultLayoutName: templates.default.layout,
    templatesRoot: toolEnv.templates.root,
    siteTemplatesRoot,
    logger: scoped.child('templates'),
    plugins,
    pluginContext: pluginContextBase,
  })

  const slugs = tagSlugs(collectSiteTags(finalSite.collections ?? [], finalSite.rootEntries))
  const renderBaseContext = {
    tagSlugs: slugs,
    model: finalSite,
    site: {
      ...finalSite.site,
      createdAt: finalSite.createdAt,
      updatedAt: finalSite.updatedAt,
      fingerprint: finalSite.fingerprint,
    },
    collections: finalSite.collections ?? [],
    layoutName: layoutPartialName,
    buildTime,
    liveReloadScript,
    ...(assetsBase ? { templates: { assetsBase } } : {}),
    ...(iconsResult.headHtml ? { iconsHead: iconsResult.headHtml } : { iconsHead: '' }),
    tagPagesEnabled: tagsConfig.anyPageEnabled,
    tagScopeByCollection: tagsConfig.scopedLinks,
  }

  const injectLiveReload = (rawHtml: string): string => {
    if (!liveReloadScript) return rawHtml
    if (rawHtml.includes('<script data-webette-preview')) return rawHtml
    const closeBodyIndex = rawHtml.lastIndexOf('</body>')
    if (closeBodyIndex === -1) return `${rawHtml}${liveReloadScript}`
    return `${rawHtml.slice(0, closeBodyIndex)}${liveReloadScript}${rawHtml.slice(closeBodyIndex)}`
  }

  const formatHtml = (rawHtml: string, targetPath: string): Promise<string> =>
    formatHtmlFs(injectLiveReload(rawHtml), targetPath, { prettyPrint, logger: scoped, cache: config.preview?.cache.html })

  const writePage = createRenderPage({
    outputDir,
    templateRenderer,
    renderBaseContext,
    writeIfChanged,
    formatHtml,
    addExpectedOutput: pluginExpected.addExpectedOutput,
  })
  let generatedPages = 0
  const renderSyntheticPage: RenderPage = async page => {
    const wrote = await writePage(page)
    if (wrote) generatedPages++
    return wrote
  }

  const { renderedPages, pages } = await renderSite({
    collectPublicModel: config.sharePublicModel || plugins.some(p => p.onGeneratePages || p.onBuilt),
    rootDir,
    outputDir,
    env: toolEnv,
    site: finalSite,
    templatesDefault: templates.default,
    templatesCustom,
    siteTemplatesRoot,
    includeDrafts,
    generateIndex,
    layoutPartialName,
    accessForbiddenLayoutName,
    notFoundLayoutName,
    writeIfChanged,
    formatHtml,
    templateRenderer,
    renderBaseContext,
    logger: scoped,
  })

  if (tagsConfig.anyPageEnabled) {
    await renderTagPages({
      slugs,
      site: finalSite,
      tagsConfig,
      renderPage: renderSyntheticPage,
      logger: scoped,
    })
  }

  const shared = pages && publicModel(finalSite, pages, outputDir, !!config.unsavedDates)
  if (shared && config.sharePublicModel) {
    await pluginContextBase.writeOutput('webette.json', JSON.stringify(shared))
    scoped.info('build.publicModel')
  }
  if (shared && plugins.length) {
    await runOnGeneratePages(plugins, finalSite, pluginContextBase, renderSyntheticPage, shared)
  }

  const sitemap = await writeSitemap({
    outputDir,
    site: finalSite,
    generateIndex,
    includeDrafts,
    unsavedDates: config.unsavedDates,
    logger: scoped,
  })
  const protectedDirs = collectProtectedDirs({
    outputDir,
    site: finalSite,
    includeDrafts,
  })
  await writeRootHtaccessFile({ outputDir, writeHtaccess, writeIfChanged })
  await protectAssetDirs({
    outputDir,
    protectAssets,
    dirsToCover: protectedDirs,
    siteTitle: finalSite.site.title,
    siteLang: finalSite.site.lang,
    assetsBase,
    accessForbiddenLayoutName,
    templateRenderer,
    formatHtml,
    writeIfChanged,
  })

  return { pages: renderedPages + generatedPages, sitemap, shared }
}
