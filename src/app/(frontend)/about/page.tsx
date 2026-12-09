import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'about',
    fallbackTitle: 'About Joyous Charity Organization',
    fallbackDescription:
      'Founded in 2018 by Atud Clovis Tendong and legalized in Cameroon (N°442/G. 37/C84/VOL I/SAAJP), discover our story, mission, vision, focus areas, and partners.',
    path: '/about',
  })
}

export default async function AboutPage() {
  return <CmsPageView slug="about" />
}
