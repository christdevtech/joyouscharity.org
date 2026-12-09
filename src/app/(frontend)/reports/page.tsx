import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'reports',
    fallbackTitle: 'Newsletters, Progress Reports & Project Proposals (EN / FR)',
    fallbackDescription:
      'Download official Joyous Charity Organization newsletters, progress reports, and project budget proposals in English and French.',
    path: '/reports',
  })
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; highlight?: string }>
}) {
  const params = await searchParams
  return <CmsPageView slug="reports" searchParams={params} />
}
