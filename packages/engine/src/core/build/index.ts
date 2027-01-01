/** Build the site, then report only the version that actually reached the output. */
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { getEnv } from '../../config/env'
import type { Logger } from '../../logging/logger'
import { checkLocalPath, rmWithRetries } from '../../utils/fs'
import { loadPreviousState, entryChanges } from '../export/history'
import { runOnBuilt } from '../../plugins/runner'
import { initializeBuild } from './initialize'
import { loadAndInitPlugins } from './plugins'
import { scanAndValidate } from './scan'
import { withBuildOutput } from './output'
import { resolveAndTransform } from './transform'
import { renderAndFinalize } from './finalize'
import { PreviewCache, PreviewPass } from './preview-cache'
import type { BuildConfig, BuildOptions, BuildResult, PreviewOptions } from './types'

export type { BuildOptions, BuildReport, BuildResult, PreviewOptions } from './types'

async function renderVersion(working: BuildConfig, history: string) {
  const previous = await loadPreviousState(history)
  const plugins = await loadAndInitPlugins(working)
  const scanned = await scanAndValidate(working, plugins)
  const transformed = await resolveAndTransform(working, plugins, scanned, previous)
  const { pages, sitemap, shared } = await renderAndFinalize(working, plugins, transformed)
  return {
    plugins, sitemap, shared, site: transformed.finalSite,
    report: { pages, draftsSkipped: scanned.draftsSkipped },
    changes: entryChanges(previous, transformed.finalSite),
  }
}

/** Keep all temporary paths on the site's drive, even when Windows uses a different drive for TEMP. */
export async function createPreviewBuilder(rootDir: string, options: PreviewOptions, logger: Logger) {
  const { env } = await getEnv()
  await checkLocalPath(rootDir, env.logging.dirName)
  const journal = join(rootDir, env.logging.dirName)
  await mkdir(journal, { recursive: true })
  const folder = await mkdtemp(join(journal, 'preview-'))
  const cache = new PreviewCache()
  const outputDir = join(folder, 'site')
  const exportDir = join(folder, 'model')
  async function clear() {
    cache.clear()
    await rmWithRetries(folder, { recursive: true, force: true })
  }
  return {
    outputDir, exportDir, clear, [Symbol.asyncDispose]: clear,
    async render() {
      const config = await initializeBuild(rootDir, { ...options, quiet: true }, logger, new PreviewPass(cache))
      const { report, changes } = await withBuildOutput(config, renderVersion, folder)
      config.scoped.info('serve.rendered', { path: outputDir, ...report, ...changes })
      return report
    },
  }
}

/** Repository archives use disposable sites. Keep packaging time and external services out of them. */
export async function buildForArchive(rootDir: string, logger: Logger) {
  const config = await initializeBuild(rootDir, {
    verbose: false, readContent: true, exportModel: { only: false },
    writeHtaccess: false, writeNginxSample: false,
  }, logger)
  config.unsavedDates = new Set()
  await withBuildOutput(config, renderVersion)
  return config.outputDir
}

export async function build(rootDir: string, options: BuildOptions, logger: Logger): Promise<BuildResult> {
  const start = performance.now()
  if (!options.quiet) logger.info('build.started', { rootDir })
  const config = await initializeBuild(rootDir, options, logger)
  const { scoped, outputDir, exportModel } = config
  const result = await withBuildOutput(config, renderVersion)
  const exportDir = exportModel.dir
  scoped.info('build.exportModel.success', { path: exportDir })
  if (exportModel.only) {
    if (!options.quiet) scoped.info('build.exportOnly.success', { path: exportDir })
  } else {
    // Only a completed local build may trigger an external service.
    if (result.shared) {
      await runOnBuilt(result.plugins.plugins, result.site, result.plugins.pluginContextBase, result.sitemap,
        { outputDir, exportDir, publicModel: result.shared })
    }
    scoped.info('build.success', { path: outputDir, ...result.report, ...result.changes })
  }
  if (!options.quiet) {
    const durationMs = Math.round(performance.now() - start)
    const duration = durationMs < 1000 ? durationMs + ' ms' : (durationMs / 1000).toFixed(1) + 's'
    logger.info('build.done', { duration, durationMs })
  }
  return { ...result.report, outputDir: exportModel.only ? null : outputDir, exportDir }
}
