import React from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getPageBySlug, getSiteGlobals, lookupPayloadRedirect } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata> {
  const { slug } = await params
  const joined = slug.map(decodeURIComponent).join('/')
  const [page, { siteSettings }] = await Promise.all([getPageBySlug(joined), getSiteGlobals()])
  if (!page) return { title: 'Page Not Found' }
  return buildSeoMetadata({
    title: page.meta?.title || page.title,
    description: page.meta?.description,
    path: `/${joined}`,
    imageCandidates: [page.meta?.image, siteSettings?.defaultOgImage],
    imageAlt: page.meta?.title || page.title,
    siteSettings,
  })
}

/**
 * Dynamic CMS Page catch-all + Layer 3 CMS-Editable Permanent 308 Redirect handler.
 * Runs page lookup and depth-0 cached redirect lookup in parallel to avoid sequential D1 stalls.
 */
export default async function DynamicCmsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const joined = slug.map(decodeURIComponent).join('/')
  const pathname = `/${joined}`

  const [cmsRedirect, page] = await Promise.all([
    lookupPayloadRedirect(pathname),
    getPageBySlug(joined),
  ])

  if (cmsRedirect) {
    permanentRedirect(cmsRedirect)
  }

  if (!page) notFound()

  return <RenderBlocks blocks={page.layout} searchParams={query} />
}
