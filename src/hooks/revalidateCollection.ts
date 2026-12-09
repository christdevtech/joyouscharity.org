import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

interface RevalidateOptions {
  /** Base path prefix for single docs (e.g. '/programs', '/news', '/team', or '' for pages) */
  pathPrefix: string
  /** Archive/list paths to also revalidate whenever a doc changes */
  listPaths?: string[]
  /** Optional cache tag to invalidate */
  tag?: string
}

const safeRevalidate = (
  logger: { info: (m: string) => void; warn: (m: string) => void },
  paths: string[],
  tag?: string,
) => {
  try {
    for (const p of paths) {
      revalidatePath(p)
    }
    if (tag) {
      revalidateTag(tag, 'max')
    }
  } catch (err) {
    logger.warn(
      `Skipped Next.js revalidation outside request context: ${err instanceof Error ? err.message : String(err)}`,
    )
  }
}

export const createRevalidateAfterChange = ({
  pathPrefix,
  listPaths = [],
  tag,
}: RevalidateOptions): CollectionAfterChangeHook => {
  return ({ doc, previousDoc, req: { payload, context } }) => {
    if (context.disableRevalidate) return doc

    const paths = new Set<string>(['/', ...listPaths])
    const slug = (doc as { slug?: string })?.slug
    const prevSlug = (previousDoc as { slug?: string })?.slug

    if (slug) {
      paths.add(slug === 'home' && pathPrefix === '' ? '/' : `${pathPrefix}/${slug}`)
    }
    if (prevSlug && prevSlug !== slug) {
      paths.add(prevSlug === 'home' && pathPrefix === '' ? '/' : `${pathPrefix}/${prevSlug}`)
    }

    safeRevalidate(payload.logger, [...paths], tag)
    return doc
  }
}

export const createRevalidateAfterDelete = ({
  pathPrefix,
  listPaths = [],
  tag,
}: RevalidateOptions): CollectionAfterDeleteHook => {
  return ({ doc, req: { payload, context } }) => {
    if (context.disableRevalidate) return doc

    const paths = new Set<string>(['/', ...listPaths])
    const slug = (doc as { slug?: string })?.slug
    if (slug) {
      paths.add(slug === 'home' && pathPrefix === '' ? '/' : `${pathPrefix}/${slug}`)
    }

    safeRevalidate(payload.logger, [...paths], tag)
    return doc
  }
}
