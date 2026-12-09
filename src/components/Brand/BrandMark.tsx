import React from 'react'
import type { Media } from '@/payload-types'
import { cn, getMediaUrl } from '@/lib/utils'

/**
 * Single source of truth for the official Joyous Charity default logo.
 * Used across Header, Footer, Payload Admin whitelabeling, Login page,
 * Favicon, and Dual Branded Emails whenever no custom override is uploaded in SiteSettings.
 */
export const DEFAULT_BRAND_LOGO_PATH = '/images/joyous-charity-logo.png'

export function resolveBrandLogo(
  media: number | Media | null | undefined,
  fallbackAlt = 'Joyous Charity Organization Logo',
): { url: string; alt: string } {
  const uploaded = getMediaUrl(media)
  if (uploaded?.url) {
    return { url: uploaded.url, alt: uploaded.alt || fallbackAlt }
  }
  return { url: DEFAULT_BRAND_LOGO_PATH, alt: fallbackAlt }
}

export interface BrandMarkProps {
  media?: number | Media | null
  alt?: string
  size?: number
  className?: string
  style?: React.CSSProperties
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  media,
  alt = 'Joyous Charity Organization',
  size = 44,
  className,
  style,
}) => {
  const resolved = resolveBrandLogo(media, alt)

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved.url}
      alt={resolved.alt}
      width={size}
      height={size}
      className={cn('rounded-full object-contain', className)}
      style={style}
    />
  )
}

export default BrandMark
