import React from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getPageBySlug, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export const dynamic = 'force-dynamic'

async function lookupPayloadRedirect(pathname: string): Promise<string | null> {
  try {
    const payload = await getPayload({ config })
    const normalized = pathname.replace(/\/+$/, '') || '/'
    const res = await payload.find({
      collection: 'redirects',
      where: {
        or: [{ from: { equals: normalized } }, { from: { equals: `${normalized}/` } }],
      },
      limit: 1,
      depth: 1,
    })

    const item = res.docs[0]
    if (!item) return null
    if (item.to?.url) return item.to.url

    const ref = item.to?.reference
    if (ref && typeof ref.value === 'object' && ref.value !== null && 'slug' in ref.value) {
      const slug = String(ref.value.slug || '')
      const prefixMap: Record<string, string> = {
        pages: '',
        programs: '/programs',
        posts: '/news',
        reports: '/reports',
        'team-members': '/team',
      }
      const prefix = prefixMap[ref.relationTo] ?? ''
      return slug === 'home' && prefix === '' ? '/' : `${prefix}/${slug}`
    }
    return null
  } catch {
    return null
  }
}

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

  // Check Layer 3 CMS redirects first
  const cmsRedirect = await lookupPayloadRedirect(pathname)
  if (cmsRedirect) {
    permanentRedirect(cmsRedirect)
  }

  const page = await getPageBySlug(joined)
  if (!page) notFound()

  return <RenderBlocks blocks={page.layout} searchParams={query} />
}
