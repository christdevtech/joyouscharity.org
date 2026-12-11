import type { GlobalAfterChangeHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'
import { purgeEdgeCachePaths } from '@/lib/cache/edgeCache'

const PRIMARY_GLOBAL_PATHS = [
  '/',
  '/about',
  '/programs',
  '/news',
  '/reports',
  '/team',
  '/gallery',
  '/donate',
  '/volunteer',
  '/contact',
]

/**
 * Factory for Global afterChange hooks that trigger Next.js on-demand ISR
 * revalidation and Cloudflare `caches.default` edge purging while respecting
 * `req.context.disableRevalidate` (e.g. during bulk seeding or migrations).
 */
export const createRevalidateGlobalHook = (tag: string): GlobalAfterChangeHook => {
  return async ({ doc, req: { payload, context } }) => {
    if (!context.disableRevalidate) {
      try {
        payload.logger.info(`Revalidating global cache tag: ${tag}`)
        revalidateTag(tag, 'max')
        revalidatePath('/', 'layout')
      } catch (err) {
        // Safe in CLI/migration contexts where Next.js request store isn't active
        payload.logger.warn(
          `Skipped Next.js revalidation for ${tag} outside request context: ${err instanceof Error ? err.message : String(err)}`,
        )
      }

      try {
        await purgeEdgeCachePaths(PRIMARY_GLOBAL_PATHS)
      } catch (err) {
        payload.logger.warn(
          `Skipped Cloudflare edge cache purge for ${tag}: ${err instanceof Error ? err.message : String(err)}`,
        )
      }
    }
    return doc
  }
}
