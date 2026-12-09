import type { Metadata } from 'next'
import type { Media, SiteSetting } from '@/payload-types'
import { getMediaUrl } from '@/lib/utils'

export const DEFAULT_OG_IMAGE_PATH = '/images/joyous-charity-og.png'
export const DEFAULT_SITE_NAME = 'Joyous Charity Organization'
export const DEFAULT_DESCRIPTION =
  'Legalized Cameroon NGO empowering orphans, youths, widows, and persons with disabilities through scholarships, menstrual dignity, clean water, sustainable agriculture, and community care.'

export function getCanonicalSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(/\/$/, '')
}

export function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath
  const base = getCanonicalSiteUrl()
  return `${base}${urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`}`
}

export interface BuildSeoMetadataOptions {
  /** Page title (without site suffix; template adds "| Joyous Charity Organization") */
  title: string
  /** Optional raw title if you want an exact override without template suffix */
  absoluteTitle?: string
  description?: string | null
  /** Relative canonical path e.g. "/programs/education" */
  path?: string
  type?: 'website' | 'article' | 'profile'
  /** Priority-ordered candidate media objects/IDs (e.g. [doc.meta?.image, doc.heroImage, siteSettings?.defaultOgImage]) */
  imageCandidates?: Array<number | Media | null | undefined>
  imageAlt?: string
  publishedTime?: string | null
  modifiedTime?: string | null
  siteSettings?: SiteSetting | null
}

/**
 * Single-source-of-truth Open Graph, WhatsApp, Facebook, LinkedIn, Telegram,
 * Instagram, and X/Twitter metadata builder.
 *
 * Always emits absolute HTTPS image URLs, explicit 1200x630 dimensions for the
 * branded default card, siteName, canonical URL, and matching Twitter cards so
 * every shared link renders with rich Joyous Charity branding.
 */
export function buildSeoMetadata(opts: BuildSeoMetadataOptions): Metadata {
  const siteUrl = getCanonicalSiteUrl()
  const siteName = opts.siteSettings?.organizationName || DEFAULT_SITE_NAME
  const cleanTitle = opts.absoluteTitle || opts.title
  const socialTitle = opts.absoluteTitle
    ? opts.absoluteTitle
    : cleanTitle.includes(siteName)
      ? cleanTitle
      : `${cleanTitle} | ${siteName}`
  const description = (opts.description || DEFAULT_DESCRIPTION).trim()
  const canonicalPath = opts.path ? (opts.path.startsWith('/') ? opts.path : `/${opts.path}`) : '/'
  const canonicalUrl = `${siteUrl}${canonicalPath === '/' ? '' : canonicalPath}`

  let resolvedImage: { url: string; alt: string; width?: number; height?: number } | null = null
  for (const candidate of opts.imageCandidates || []) {
    const media = getMediaUrl(candidate)
    if (media?.url) {
      resolvedImage = {
        url: toAbsoluteUrl(media.url),
        alt: media.alt || opts.imageAlt || socialTitle,
        width: media.width || undefined,
        height: media.height || undefined,
      }
      break
    }
  }

  if (!resolvedImage) {
    resolvedImage = {
      url: toAbsoluteUrl(DEFAULT_OG_IMAGE_PATH),
      alt: opts.imageAlt || `${siteName} — Let's Smile Together`,
      width: 1200,
      height: 630,
    }
  }

  const ogImage = {
    url: resolvedImage.url,
    alt: resolvedImage.alt,
    ...(resolvedImage.width ? { width: resolvedImage.width } : {}),
    ...(resolvedImage.height ? { height: resolvedImage.height } : {}),
  }

  return {
    title: opts.absoluteTitle ? { absolute: opts.absoluteTitle } : opts.title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: opts.type || 'website',
      url: canonicalUrl,
      siteName,
      locale: 'en_US',
      title: socialTitle,
      description,
      images: [ogImage],
      ...(opts.type === 'article' && opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.type === 'article' && opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      site: '@joyousCharity',
      title: socialTitle,
      description,
      images: [resolvedImage.url],
    },
  }
}
