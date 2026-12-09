import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'volunteer',
    fallbackTitle: 'Volunteer & Become a Member',
    fallbackDescription:
      'Join Joyous Charity Organization as a local or international volunteer across 23+ specialist areas in education, health, agriculture, media, fundraising, and community outreach.',
    path: '/volunteer',
  })
}

export default async function VolunteerPage() {
  return <CmsPageView slug="volunteer" />
}
