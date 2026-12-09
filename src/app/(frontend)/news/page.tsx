import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'news',
    fallbackTitle: 'News & Field Stories',
    fallbackDescription:
      'Read field updates, outreach stories, scholarship drives, orphanage visits, and community impact reports from Joyous Charity Organization in Cameroon.',
    path: '/news',
  })
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>
}) {
  const params = await searchParams
  return <CmsPageView slug="news" searchParams={params} />
}
