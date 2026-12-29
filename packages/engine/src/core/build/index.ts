/** Build the site, then report only the version that actually reached the output. */
import type { Logger } from '../../logging/logger'
import { loadPreviousState, entryChanges } from '../export/history'
import { runOnBuilt } from '../../plugins/runner'
import { initializeBuild } from './initialize'
import { loadAndInitPlugins } from './plugins'
import { scanAndValidate } from './scan'
import { withBuildOutput } from './output'
import { checkDestination, copyPublicFiles } from './public'
import { resolveAndTransform } from './transform'
import { renderAndFinalize } from './finalize'
import { PreviewCache, PreviewPass } from './preview-cache'
import type { BuildConfig, BuildOptions, BuildReport } from './types'

export type { BuildOptions, BuildReport } from './types'

async function renderVersion(working: BuildConfig, history: string) {
  const previous = await loadPreviousState(history)
  const plugins = await loadAndInitPlugins(working)
  const scanned = await scanAndValidate(working, plugins)
  const transformed = await resolveAndTransform(working, plugins, scanned, previous)
  const { pages, sitemap } = await renderAndFinalize(working, plugins, transformed)
  return {
    plugins, sitemap, site: transformed.finalSite,
    report: { pages, draftsSkipped: scanned.draftsSkipped },
    changes: entryChanges(previous, transformed.finalSite),
  }
}

/** Build only the files for visitors, leaving any preview and external services alone. */
export async function buildPublic(rootDir: string, destination: string, logger: Logger): Promise<BuildReport> {
  const target = await checkDestination(rootDir, destination)
  const config = await initializeBuild(rootDir, {
    verbose: false, readContent: true, exportModel: { only: false },
    writeHtaccess: false, writeNginxSample: false,
  }, logger)
  return withBuildOutput(config, async working => {
    // A copy does not save its model. Keep its temporary timestamps out of
    // the sitemap so publishing twice can report an unchanged site.
    working.unsavedDates = new Set()
    const { report } = await renderVersion(working, config.exportModel.dir)
    await copyPublicFiles(working.outputDir, target)
    return report
  }, { temporary: true })
}

export function createPreviewBuilder(rootDir: string, options: BuildOptions, logger: Logger) {
  const cache = new PreviewCache()
  const live = { ...options, liveReload: true, quiet: true }
  return {
    render: () => buildLocal(rootDir, live, logger, new PreviewPass(cache)),
    clear: () => cache.clear(),
  }
}

export function build(rootDir: string, options: BuildOptions, logger: Logger) {
  return buildLocal(rootDir, options, logger)
}

async function buildLocal(rootDir: string, options: BuildOptions, logger: Logger, preview?: PreviewPass): Promise<BuildReport> {
  const start = performance.now()
  if (!options.quiet) logger.info('build.started', { rootDir })
  const config = await initializeBuild(rootDir, options, logger)
  config.preview = preview
  const { scoped, outputDir, exportModel } = config
  const result = await withBuildOutput(config, working => renderVersion(working, exportModel.dir))
  // Only a completed local publication may trigger an external service.
  if (!options.liveReload && !exportModel.only && config.readContent) {
    await runOnBuilt(result.plugins.plugins, result.site, result.plugins.pluginContextBase, result.sitemap)
  }
  scoped.info('build.exportModel.success', { path: exportModel.dir })
  if (exportModel.only) {
    if (!options.quiet) scoped.info('build.exportOnly.success', { path: exportModel.dir })
  } else {
    scoped.info('build.success', { path: outputDir, ...result.report, ...result.changes })
  }
  if (!options.quiet) {
    const durationMs = Math.round(performance.now() - start)
    const duration = durationMs < 1000 ? durationMs + ' ms' : (durationMs / 1000).toFixed(1) + 's'
    logger.info('build.done', { duration, durationMs })
  }
  return result.report
}
