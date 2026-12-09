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
  if (!m.url) return null
  return {
    url: m.url,
    alt: m.alt || 'Joyous Charity Organization',
    mimeType: m.mimeType || undefined,
    width: m.width || undefined,
    height: m.height || undefined,
  }
}
