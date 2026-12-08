import type { GlobalAfterChangeHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * Factory for Global afterChange hooks that trigger Next.js on-demand ISR
 * revalidation while respecting `req.context.disableRevalidate` (e.g. during
 * bulk seeding or migrations).
 */
export const createRevalidateGlobalHook = (tag: string): GlobalAfterChangeHook => {
  return ({ doc, req: { payload, context } }) => {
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
    }
    return doc
  }
}
