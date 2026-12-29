/**
 * Built-in Handlebars helpers available in templates.
 */

import type Handlebars from 'handlebars'
import type { Collection, Entry } from '../model'
import {
  findEntriesByTags,
  collectListedEntries,
  collectCollectionTags as getCollectionTagsUtil,
  collectSiteTags as getSiteTagsUtil,
  type TagFilterMode,
} from '../tag-filter'
import { normalizeSlug } from '../../utils/naming'
import {
  buildImageHtml,
  isImageBlock,
  normalizeVariantName,
  resolveImageSource,
  resolveDefaultVariant,
} from './image-utils'
import { buildSocialHead } from './social-head'
import { isHbsOptions, resolveRoot } from './types'
import { registerMenuHelper } from './menu'
import { normalizeRouteSlashes } from '../../utils/path'

function registerMatchHelper(hb: typeof Handlebars) {
  if (hb.helpers.match) return
  hb.registerHelper(
    'match',
    (value: unknown, pattern: unknown, flags?: unknown, options?: unknown) => {
      const isOptionsObject = isHbsOptions(flags)
      const normalizedFlags = isOptionsObject ? undefined : flags
      if (value == null || pattern == null) return ''
      const str = String(value)
      const source = String(pattern)
      try {
        const regex = new RegExp(
          source,
          normalizedFlags != null ? String(normalizedFlags) : undefined,
        )
        const res = str.match(regex)
        if (!res) return ''
        return res[1] ?? res[0] ?? ''
      } catch {
        return ''
      }
    },
  )
}

export function registerDefaultHelpers(hb: typeof Handlebars, options?: { defaultLayoutName?: string }) {
  const fallbackLayout = options?.defaultLayoutName?.trim() || 'layout'

  const safeString = (value: unknown) => (value == null ? '' : String(value))

  hb.registerHelper('displayName', function (this: unknown, value: unknown, options: Handlebars.HelperOptions) {
    const isOptionsOnly = isHbsOptions(value) && options === undefined
    const target = isOptionsOnly ? (this as unknown) : value

    if (!target || typeof target !== 'object') return ''

    const obj = target as Record<string, unknown>
    const displayName =
      typeof obj.displayName === 'string' && obj.displayName.trim()
        ? obj.displayName.trim()
        : undefined
    if (displayName) return displayName

    const name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : undefined
    return name ?? ''
  })

  const toNumber = (value: unknown): number | null => {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  const toDate = (value: unknown): Date | null => {
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
    if (typeof value === 'number') {
      const d = new Date(value)
      return Number.isNaN(d.getTime()) ? null : d
    }
    if (typeof value === 'string' && value.trim()) {
      const d = new Date(value)
      return Number.isNaN(d.getTime()) ? null : d
    }
    return null
  }

  const resolveLocaleFromContext = (options: Handlebars.HelperOptions): string | undefined => {
    const root = resolveRoot(options)
    const site = root.site ?? root.model?.site
    const lang = site?.lang || site?.locale || site?.language
    if (typeof lang === 'string' && lang.trim()) return lang.trim()
    const loggingLocale = root.logging?.locale
    if (typeof loggingLocale === 'string' && loggingLocale.trim()) return loggingLocale.trim()
    return undefined
  }

  const resolveDefaultVariantFromContext = (options: Handlebars.HelperOptions) => {
    const root = resolveRoot(options)
    const site = root.site ?? root.model?.site
    return resolveDefaultVariant(site)
  }

  const resolveAssetsBaseFromContext = (options: Handlebars.HelperOptions): string | undefined => {
    const root = resolveRoot(options)
    const base = root.templates?.assetsBase
    if (typeof base === 'string' && base.trim()) return base.trim()
    return undefined
  }

  const truncate = (value: string, length: number) => {
    if (length <= 0) return ''
    if (value.length <= length) return value
    return `${value.slice(0, length)}.`
  }

  hb.registerHelper('imageSrc', function (block: unknown, options: Handlebars.HelperOptions) {
    if (!isImageBlock(block)) return ''
    const variant = normalizeVariantName(options?.hash?.variant)
    const defaultVariant = resolveDefaultVariantFromContext(options)
    const picked = resolveImageSource(block, variant, defaultVariant)
    return picked.src ?? ''
  })

  hb.registerHelper('image', function (block: unknown, options: Handlebars.HelperOptions) {
    if (!isImageBlock(block)) return ''
    const hash = options?.hash ?? {}

    const variant = normalizeVariantName(hash.variant)
    const root = resolveRoot(options)
    const site = root.site ?? root.model?.site

    const dataAttrs: Record<string, string> = {}
    for (const [key, value] of Object.entries(hash)) {
      if (key.startsWith('data-')) {
        dataAttrs[key] = String(value)
      }
    }

    const html = buildImageHtml(block, {
      variant,
      alt: hash.alt,
      title: hash.title,
      className: hash.class,
      id: hash.id,
      loading: hash.loading,
      decoding: hash.decoding,
      sizes: hash.sizes,
      figure: Boolean(hash.figure),
      caption: hash.caption,
      figureClass: hash.figureClass,
      data: Object.keys(dataAttrs).length ? dataAttrs : undefined,
      site,
    })

    return new hb.SafeString(html)
  })

  hb.registerHelper('asset', function (value: unknown, options) {
    const raw = value == null ? '' : String(value)
    const base = resolveAssetsBaseFromContext(options)
    if (!base) return raw
    const clean = normalizeRouteSlashes(raw)
    return clean ? `${base}/${clean}` : base
  })

  hb.registerHelper(
    'renderSocialHead',
    function (this: unknown, context: unknown, options: Handlebars.HelperOptions) {
      const isOptionsOnly = isHbsOptions(context) && options === undefined
      const normalizedOptions = isOptionsOnly ? context : options
      const target = isOptionsOnly ? (this as unknown) : context

      const root =
        normalizedOptions?.data?.root && typeof normalizedOptions.data.root === 'object'
          ? (normalizedOptions.data.root as Record<string, unknown>)
          : {}
      const page = target && typeof target === 'object' ? (target as Record<string, unknown>) : {}
      const html = buildSocialHead({ root, page })
      return html ? new hb.SafeString(html) : ''
    },
  )

  hb.registerHelper('eq', (a: unknown, b: unknown) => a === b)
  hb.registerHelper('neq', (a: unknown, b: unknown) => a !== b)
  hb.registerHelper('in', (value: unknown, list: unknown) =>
    Array.isArray(list) ? list.includes(value as never) : false,
  )
  hb.registerHelper(
    'safe',
    (html: unknown) => new hb.SafeString(html == null ? '' : String(html)),
  )
  hb.registerHelper('first', (arr: unknown) => (Array.isArray(arr) ? arr[0] : undefined))
  hb.registerHelper('firstBlockOfType', (blocks: unknown, type: string) =>
    Array.isArray(blocks) ? blocks.find((b: any) => b?.type === type) : undefined,
  )
  hb.registerHelper('upper', (value: unknown) => safeString(value).toUpperCase())
  hb.registerHelper('lower', (value: unknown) => safeString(value).toLowerCase())
  hb.registerHelper('capitalize', (value: unknown) => {
    const s = safeString(value)
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
  })
  hb.registerHelper('titleCase', (value: unknown) =>
    safeString(value).replace(
      /\w\S*/g,
      (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    ),
  )
  hb.registerHelper('truncate', (value: unknown, len: unknown) => {
    const s = safeString(value)
    const length = typeof len === 'number' ? len : parseInt(String(len), 10)
    return Number.isFinite(length) ? truncate(s, length) : s
  })
  hb.registerHelper('nl2br', (value: unknown) => {
    const s = safeString(value)
    if (!s) return ''
    const html = s.replace(/\r?\n/g, '<br>')
    return new hb.SafeString(html)
  })
  registerMatchHelper(hb)
  hb.registerHelper('formatDate', function (value: unknown, options) {
    const date = toDate(value)
    if (!date) return ''
    const hash = options?.hash ?? {}
    const localeFromHash =
      typeof hash.locale === 'string' && hash.locale.trim() ? hash.locale.trim() : undefined
    const locale = localeFromHash ?? resolveLocaleFromContext(options)
    const dateStyle = hash.dateStyle || hash.format || 'medium'
    const timeStyle = hash.timeStyle || undefined
    try {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: dateStyle as Intl.DateTimeFormatOptions['dateStyle'],
        timeStyle: timeStyle as Intl.DateTimeFormatOptions['timeStyle'],
      }).format(date)
    } catch {
      return date.toISOString()
    }
  })
  hb.registerHelper('fromNow', function (value: unknown, options) {
    const date = toDate(value)
    if (!date) return ''

    const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000)
    const absSeconds = Math.abs(diffSeconds)

    const localeFromHash =
      typeof options?.hash?.locale === 'string' && options.hash.locale.trim()
        ? options.hash.locale.trim()
        : undefined
    const locale = localeFromHash ?? resolveLocaleFromContext(options)

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

    const units: { threshold: number; divisor: number; unit: Intl.RelativeTimeFormatUnit }[] = [
      { threshold: 31536000, divisor: 31536000, unit: 'year' }, // 365 days
      { threshold: 2592000, divisor: 2592000, unit: 'month' }, // 30 days
      { threshold: 86400, divisor: 86400, unit: 'day' },
      { threshold: 3600, divisor: 3600, unit: 'hour' },
      { threshold: 60, divisor: 60, unit: 'minute' },
    ]

    for (const { threshold, divisor, unit } of units) {
      if (absSeconds >= threshold) {
        const valueRounded = Math.round(diffSeconds / divisor)
        return rtf.format(valueRounded, unit)
      }
    }

    return rtf.format(diffSeconds, 'second')
  })
  hb.registerHelper('add', (a: unknown, b: unknown) => {
    const na = toNumber(a)
    const nb = toNumber(b)
    if (na == null || nb == null) return ''
    return na + nb
  })
  hb.registerHelper('subtract', (a: unknown, b: unknown) => {
    const na = toNumber(a)
    const nb = toNumber(b)
    if (na == null || nb == null) return ''
    return na - nb
  })
  hb.registerHelper('multiply', (a: unknown, b: unknown) => {
    const na = toNumber(a)
    const nb = toNumber(b)
    if (na == null || nb == null) return ''
    return na * nb
  })
  hb.registerHelper('divide', (a: unknown, b: unknown) => {
    const na = toNumber(a)
    const nb = toNumber(b)
    if (na == null || nb == null || nb === 0) return ''
    return na / nb
  })
  hb.registerHelper('percent', (part: unknown, total: unknown, decimals?: unknown) => {
    const p = toNumber(part)
    const t = toNumber(total)
    if (p == null || t == null || t === 0) return ''
    const d =
      typeof decimals === 'number'
        ? decimals
        : Number.isFinite(Number(decimals))
          ? Number(decimals)
          : 0
    const value = (p / t) * 100
    return d > 0 ? value.toFixed(d) : Math.round(value)
  })

  hb.registerHelper('withCollection', function (slug: string, options: Handlebars.HelperOptions) {
    const root = resolveRoot(options)
    const collections: Collection[] = root.model?.collections ?? root.collections ?? []
    const match = collections.find(
      (col) => col.slug === slug || col.id === slug || col.route === slug,
    )
    return match ? options.fn(match, { data: options.data }) : ''
  })

  hb.registerHelper('withEntry', function (identifier: string, options: Handlebars.HelperOptions) {
    const root = resolveRoot(options)
    const collections: Collection[] = root.model?.collections ?? root.collections ?? []
    const rootEntries: Entry[] = root.model?.rootEntries ?? []

    let foundEntry: Entry | undefined
    let foundCollection: Collection | undefined

    for (const col of collections) {
      const entry = col.entries.find(
        (ent) =>
          ent.slug === identifier ||
          ent.id === identifier ||
          (ent.route && ent.route.replace(/\/+$/, '') === identifier.replace(/\/+$/, '')),
      )
      if (entry) {
        foundEntry = entry
        foundCollection = col
        break
      }
    }

    if (!foundEntry) {
      foundEntry = rootEntries.find(
        (ent) =>
          ent.slug === identifier ||
          ent.id === identifier ||
          (ent.route && ent.route.replace(/\/+$/, '') === identifier.replace(/\/+$/, '')),
      )
    }

    if (!foundEntry) return ''
    const data = { ...(options.data || {}), collection: foundCollection }
    return options.fn(foundEntry, { data })
  })

  hb.registerHelper(
    'filterByTag',
    function (this: Record<string, unknown>, entries: unknown, options: Handlebars.HelperOptions) {
      if (!Array.isArray(entries)) return []
      const tags = options.hash?.tags ?? ''
      const mode: TagFilterMode = options.hash?.mode === 'and' ? 'and' : 'or'
      return findEntriesByTags(entries as Entry[], { tags, mode })
    },
  )

  hb.registerHelper(
    'collectAllEntries',
    function (this: Record<string, unknown>, collections?: unknown) {
      const cols = Array.isArray(collections)
        ? collections
        : Array.isArray(this.collections)
          ? this.collections
          : []
      const rootEntries = Array.isArray(
        (this.model as Record<string, unknown>)?.rootEntries,
      )
        ? ((this.model as Record<string, unknown>).rootEntries as Entry[])
        : undefined
      return collectListedEntries(cols as Collection[], rootEntries)
    },
  )

  hb.registerHelper(
    'getCollectionTags',
    function (collection: unknown) {
      if (!collection || typeof collection !== 'object') return []
      return getCollectionTagsUtil(collection as Collection)
    },
  )

  hb.registerHelper(
    'getSiteTags',
    function (this: Record<string, unknown>) {
      const cols = Array.isArray(this.collections) ? (this.collections as Collection[]) : []
      const rootEntries = Array.isArray((this.model as Record<string, unknown>)?.rootEntries)
        ? ((this.model as Record<string, unknown>).rootEntries as Entry[])
        : undefined
      return getSiteTagsUtil(cols, rootEntries)
    },
  )

  const slugForTag = (tag: unknown, options?: Handlebars.HelperOptions | null) => {
    if (tag == null) return ''
    const slugs = options ? resolveRoot(options).tagSlugs : undefined
    return slugs?.get(String(tag)) ?? normalizeSlug(String(tag))
  }
  hb.registerHelper('slugifyTag', slugForTag)

  hb.registerHelper('tagRoute', (tag: unknown, collectionOrOptions: unknown, maybeOptions: unknown) => {
    // Handlebars options objects always have both `hash` and `data`; collection objects never do.
    const hbsOptions = isHbsOptions(maybeOptions) ? maybeOptions
      : isHbsOptions(collectionOrOptions) ? collectionOrOptions
      : null
    const slug = slugForTag(tag, hbsOptions)
    if (!slug) return ''
    const root = hbsOptions?.data?.root

    const resolveColRoute = (col: Record<string, unknown>): string =>
      typeof col.route === 'string'
        ? normalizeRouteSlashes(col.route)
        : typeof col.slug === 'string' ? col.slug : ''

    const isExplicitCollection = collectionOrOptions != null && typeof collectionOrOptions === 'object' && !isHbsOptions(collectionOrOptions)
    if (isExplicitCollection) {
      const col = collectionOrOptions as Record<string, unknown>
      const colRoute = resolveColRoute(col)
      if (colRoute) return `/${colRoute}/tag/${slug}/`
      return `/tag/${slug}/`
    }

    if (root?.tagScopeByCollection && root?.collection != null) {
      const col = root.collection as Record<string, unknown>
      const colRoute = resolveColRoute(col)
      if (colRoute) return `/${colRoute}/tag/${slug}/`
    }

    return `/tag/${slug}/`
  })

  registerMenuHelper(hb)

  hb.registerHelper('renderLayout', function (name: unknown, options) {
    const layoutName = (typeof name === 'string' && name.trim()) || fallbackLayout
    const partial = hb.partials[layoutName]
    if (!partial) return ''

    const context = options.data?.root ?? {}
    const templateFn =
      typeof partial === 'function'
        ? (partial as Handlebars.TemplateDelegate)
        : hb.compile(partial as string, { preventIndent: true })

    return new hb.SafeString(templateFn(context))
  })
}
