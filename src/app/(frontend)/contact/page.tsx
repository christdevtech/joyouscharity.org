import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'contact',
    fallbackTitle: 'Contact Joyous Charity Organization',
    fallbackDescription:
      'Reach our Molyko-Buea, Cameroon office by phone, WhatsApp, email, or online contact form.',
    path: '/contact',
  })
}

export default async function ContactPage() {
  return <CmsPageView slug="contact" />
}
