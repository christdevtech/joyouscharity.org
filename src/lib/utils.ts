import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: 'USD' | 'XAF' = 'USD'): string {
  if (currency === 'XAF') {
    return `${Math.round(amount).toLocaleString('en-US')} XAF`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return ''
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateString))
  } catch {
    return ''
  }
}

/**
 * Returns the configured public R2 CDN origin (e.g. `https://media.joyouscharity.org`),
 * or an empty string when running in local dev / staging without a dedicated R2 custom domain.
 */
export function getPublicR2BaseUrl(): string {
  return (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').trim().replace(/\/+$/, '')
}

/**
 * Maps public Payload upload URLs (`/api/media/file/<key>` or `/api/documents/file/<key>`)
 * directly to the dedicated Cloudflare R2 custom domain (`media.joyouscharity.org`)
 * so browsers and CDNs fetch photos & PDFs straight from edge-cached R2 without invoking
 * the Next.js / Payload Worker.
 *
 * Private collections (such as `/api/application-files/file/*`) are intentionally never mapped.
 */
export function mapPublicR2Url(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null
  const r2Base = getPublicR2BaseUrl()
  if (!r2Base) return url

  // Already pointing at the R2 custom domain
  if (url.startsWith(`${r2Base}/`)) return url

  const match = url.match(/^(?:https?:\/\/[^/]+)?\/api\/(?:media|documents)\/file\/(.+?)(?:\?.*)?$/i)
  if (!match?.[1]) return url

  return `${r2Base}/${match[1].replace(/^\/+/, '')}`
}

export function getMediaUrl(
  media: unknown,
): { url: string; alt: string; mimeType?: string; width?: number; height?: number } | null {
  if (!media || typeof media !== 'object') return null
  const m = media as {
    url?: string | null
    alt?: string | null
    mimeType?: string | null
    width?: number | null
    height?: number | null
  }
  const resolvedUrl = mapPublicR2Url(m.url)
  if (!resolvedUrl) return null
  return {
    url: resolvedUrl,
    alt: m.alt || 'Joyous Charity Organization',
    mimeType: m.mimeType || undefined,
    width: m.width || undefined,
    height: m.height || undefined,
  }
}
