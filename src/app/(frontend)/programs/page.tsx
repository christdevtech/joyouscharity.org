import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'programs',
    fallbackTitle: 'Programs & Active Fundraising Campaigns',
    fallbackDescription:
      'Explore Joyous Charity Organization’s active fundraising drives and ongoing programs across education, orphanage feeding, clean water, sanitary dignity, agriculture, women empowerment, and disability inclusion.',
    path: '/programs',
  })
}

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; fundraising?: string }>
}) {
  const params = await searchParams
  return <CmsPageView slug="programs" searchParams={params} />
}
