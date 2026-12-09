import React from 'react'
import type { Metadata } from 'next'
import { CmsPageView, generateCmsPageMetadata } from '@/lib/cms/pageRoute'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return generateCmsPageMetadata({
    slug: 'donate',
    fallbackTitle: 'Donate & Support Active Campaigns',
    fallbackDescription:
      'Support Joyous Charity Organization online via CamerPay (MTN MoMo, Orange Money, Visa/Mastercard, PayPal), WorldRemit, or Ecobank Cameroon bank transfer.',
    path: '/donate',
  })
}

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string }>
}) {
  const params = await searchParams
  return <CmsPageView slug="donate" searchParams={params} />
}
