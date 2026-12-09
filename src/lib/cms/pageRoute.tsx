import React from 'react'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getPageBySlug, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export interface CmsPageMetadataOptions {
  slug: string
  fallbackTitle: string
  fallbackDescription: string
  path: string
}

/**
 * Single-source-of-truth metadata loader for all CMS-backed pages.
 * Reads the Page's SEO tab (`meta.title`, `meta.description`, `meta.image`) from Payload CMS
 * and automatically falls back to sensible defaults + branded 1200x630 Open Graph card.
 */
export async function generateCmsPageMetadata(opts: CmsPageMetadataOptions): Promise<Metadata> {
  const [page, { siteSettings }] = await Promise.all([
    getPageBySlug(opts.slug),
    getSiteGlobals(),
  ])

  return buildSeoMetadata({
    title: page?.meta?.title || page?.title || opts.fallbackTitle,
    description: page?.meta?.description || opts.fallbackDescription,
    path: opts.path,
    imageCandidates: [page?.meta?.image, siteSettings?.defaultOgImage],
    imageAlt: page?.meta?.title || page?.title || opts.fallbackTitle,
    siteSettings,
  })
}

/**
 * Single-source-of-truth CMS page renderer.
 * Renders the Page's Payload CMS modular block layout (`RenderBlocks`) with live URL searchParams.
 */
export const CmsPageView: React.FC<{
  slug: string
  searchParams?: Record<string, string | undefined>
  fallback?: React.ReactNode
}> = async ({ slug, searchParams, fallback }) => {
  const page = await getPageBySlug(slug)
  if (page?.layout && page.layout.length > 0) {
    return <RenderBlocks blocks={page.layout} searchParams={searchParams} />
  }
  return <>{fallback ?? null}</>
}
