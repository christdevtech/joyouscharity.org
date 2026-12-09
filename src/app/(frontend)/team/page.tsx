import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'team',
    fallbackTitle: 'Our Team, Coordinators & International Ambassadors',
    fallbackDescription:
      'Meet the dedicated founders, coordinators, volunteers, and international ambassadors powering Joyous Charity Organization.',
    path: '/team',
  })
}

export default async function TeamPage() {
  return <CmsPageView slug="team" />
}
