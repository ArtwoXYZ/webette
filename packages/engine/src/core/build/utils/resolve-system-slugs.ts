/**
 * Resolves system slug collisions by renaming conflicting slugs with a numeric suffix.
 *
 * If any collection slug, root entry slug, or entry slug within a collection matches
 * a reserved system route (e.g. 'tag'), the slug is renamed to '{slug}-0' (or '{slug}-1',
 * etc. if needed) and a warning is emitted.
 */

import type { Site } from '../../model'
import type { Logger } from '../../../logging/logger'
import { resolveRoutes } from '../../routes'

export const SYSTEM_SLUGS = ['tag']

function findUniqueSlug(base: string, taken: Set<string>): string {
  let i = 0
  let candidate = `${base}-${i}`
  while (taken.has(candidate)) {
    i++
    candidate = `${base}-${i}`
  }
  return candidate
}

/** Plugins reserve top-level routes. Tag pages also live inside collections. */
export function resolveSystemSlugCollisions(
  site: Site, logger: Logger, extraReserved: string[] = [], tagsEnabled = true,
): Site {
  const builtIn = new Set(tagsEnabled ? SYSTEM_SLUGS : [])
  if (!builtIn.size && !extraReserved.length) return site
  const reserved = new Set([...builtIn, ...extraReserved])
  const taken = new Set((site.collections ?? []).map(collection => collection.slug))
  const namesByParent = new Map<string, Set<string>>()
  const siblings = (path: string) => {
    const names = namesByParent.get(path) ?? new Set<string>()
    namesByParent.set(path, names)
    return names
  }
  const parentOf = (path: string) => path.split("/").slice(0, -1).join("/")
  for (const name of reserved) siblings("").add(name)
  for (const entry of site.rootEntries ?? []) siblings("").add(entry.slug)
  for (const collection of site.collections ?? []) {
    siblings(parentOf(collection.path)).add(collection.routeSlug ?? collection.slug)
    const names = siblings(collection.path)
    for (const entry of collection.entries) names.add(entry.slug)
  }
  let changed = false
  const indexes = site.indexes?.collections ? { ...site.indexes.collections } : undefined
  const collections = site.collections?.map(collection => {
    const original = collection.slug || collection.id
    const parent = parentOf(collection.path)
    const reservedHere = parent ? builtIn : reserved
    let slug = original
    let segment = collection.routeSlug ?? original
    if (reservedHere.has(segment)) {
      const names = siblings(parent)
      const next = findUniqueSlug(segment, names)
      names.add(next)
      slug = taken.has(next) ? findUniqueSlug(next, taken) : next
      taken.add(slug)
      logger.warn('build.tags.slugRenamed', { oldSlug: segment, newSlug: next })
      segment = next
      if (indexes?.[original]) {
        indexes[slug] = indexes[original]
        delete indexes[original]
      }
      changed = true
    }
    const names = siblings(collection.path)
    const entries = collection.entries.map(entry => {
      const oldSlug = entry.slug || entry.id
      if (!builtIn.has(oldSlug)) return entry
      const newSlug = findUniqueSlug(oldSlug, names)
      names.add(newSlug)
      changed = true
      logger.warn('build.tags.slugRenamedInCollection', { oldSlug, newSlug, collection: slug })
      return { ...entry, slug: newSlug }
    })
    return { ...collection, slug, routeSlug: segment === slug ? undefined : segment, entries }
  })

  const rootEntries = site.rootEntries?.map(entry => {
    const oldSlug = entry.slug || entry.id
    if (!reserved.has(oldSlug)) return entry
    const newSlug = findUniqueSlug(oldSlug, siblings(""))
    siblings("").add(newSlug)
    logger.warn('build.tags.slugRenamed', { oldSlug, newSlug })
    changed = true
    return { ...entry, slug: newSlug }
  })

  if (!changed) return site
  // Reuse the normal router so renamed parents keep their nested sections.
  return resolveRoutes({
    ...site,
    ...(collections ? { collections } : {}),
    ...(rootEntries ? { rootEntries } : {}),
    ...(indexes ? { indexes: { ...site.indexes, collections: indexes } } : {}),
  })
}
