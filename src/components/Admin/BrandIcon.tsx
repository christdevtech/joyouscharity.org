import React from 'react'
import type { Payload } from 'payload'
import type { SiteSetting } from '@/payload-types'
import { BrandMark } from '@/components/Brand/BrandMark'

/**
 * Compact Joyous Charity circular brand icon for Payload Admin sidebar & nav.
 * Uses the custom logo uploaded in Site Settings if present, or falls back to the official default logo.
 */
export const BrandIcon: React.FC<{ payload?: Payload; size?: number }> = async ({
  payload,
  size = 32,
}) => {
  let logo: SiteSetting['logo'] = null
  if (payload) {
    try {
      const settings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
      logo = settings?.logo ?? null
    } catch {
      // Fallback to default official logo
    }
  }

  return (
    <BrandMark
      media={logo}
      alt="Joyous Charity Organization"
      size={size}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '9999px',
        objectFit: 'contain',
        display: 'block',
        flexShrink: 0,
      }}
    />
  )
}

export default BrandIcon
