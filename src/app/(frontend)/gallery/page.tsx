import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'gallery',
    fallbackTitle: 'Photo & Video Gallery',
    fallbackDescription:
      'Browse Joyous Charity Organization field photography and outreach videos across Cameroon with full zoom lightbox viewing.',
    path: '/gallery',
  })
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  return <CmsPageView slug="gallery" searchParams={params} />
}
