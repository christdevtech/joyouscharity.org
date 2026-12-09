import React from 'react'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { CamerPayDonateWidget } from '@/components/Donations/CamerPayDonateWidget'
import { ManualDonationChannels } from '@/components/Donations/ManualDonationChannels'
import { Accordion } from '@/components/ui/Accordion'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getPrograms, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Donate & Support Active Campaigns',
  description:
    'Support Joyous Charity Organization online via CamerPay (MTN MoMo, Orange Money, Visa/Mastercard, PayPal), WorldRemit, or Ecobank Cameroon bank transfer.',
  path: '/donate',
})

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string }>
}) {
  const params = await searchParams
  const [{ siteSettings, donationSettings }, campaigns] = await Promise.all([
    getSiteGlobals(),
    getPrograms({ limit: 24 }),
  ])

  const tiers = donationSettings?.impactTiers || []
  const faqs = donationSettings?.faqs || []

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="hand-heart" size={14} />
              Give With Confidence
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              {donationSettings?.headline || 'Every Gift Brings a Smile & Lasting Change'}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              {donationSettings?.subheadline ||
                'Support an active fundraising goal or our general humanitarian fund using CamerPay online checkout (MTN MoMo, Orange Money, Cards, PayPal) or direct transfer.'}
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* Online CamerPay Checkout + Impact Tiers */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CamerPayDonateWidget
              campaigns={campaigns}
              donationSettings={donationSettings}
              initialCampaignSlug={params.campaign}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-2xl font-extrabold text-[#18141A]">
              What Your Generosity Funds
            </h2>
            {(tiers.length > 0
              ? tiers
              : [
                  {
                    id: 't1',
                    icon: 'graduation-cap',
                    amount: '$25',
                    title: 'Back-to-School Kit for 1 Child',
                    description: 'Books, school bag, writing materials, and uniform support for an orphan or IDP pupil.',
                    featured: false,
                  },
                  {
                    id: 't2',
                    icon: 'sanitary-dignity',
                    amount: '$50',
                    title: 'Free Pads Dignity Pack for 10 Girls',
                    description: 'Supplies reusable sanitary pads and menstrual hygiene workshops in rural schools.',
                    featured: true,
                  },
                  {
                    id: 't3',
                    icon: 'utensils',
                    amount: '$100',
                    title: 'Nourish an Orphanage Home',
                    description: 'Provides nutritious meals, rice, oil, and local Cameroonian delicacies for children.',
                    featured: false,
                  },
                  {
                    id: 't4',
                    icon: 'sewing-empowerment',
                    amount: '$250',
                    title: 'Empower a Widow or Youth Entrepreneur',
                    description: 'Contributes toward sewing machines, agricultural tools, or small business startup capital.',
                    featured: false,
                  },
                ]
            ).map((tier, idx) => (
              <div
                key={tier.id || idx}
                className={`flex items-start gap-4 rounded-2xl border p-5 transition ${
                  tier.featured
                    ? 'border-[#A20019]/40 bg-[#FDF2F4]/70 shadow-sm'
                    : 'border-neutral-200 bg-white'
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#A20019] text-white">
                  <AppIcon name={tier.icon || 'hand-heart'} size={21} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-extrabold text-[#A20019]">
                      {tier.amount}
                    </span>
                    <span className="font-display text-base font-bold text-[#18141A]">
                      — {tier.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#524B57]">{tier.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Manual Direct Channels */}
        <div>
          <h2 className="mb-6 font-display text-2xl font-extrabold text-[#18141A] sm:text-3xl">
            Direct Transfer &amp; International Channels
          </h2>
          <ManualDonationChannels
            donationSettings={donationSettings}
            siteSettings={siteSettings}
          />
        </div>

        {/* Donation FAQs */}
        {faqs.length > 0 && (
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 text-center font-display text-2xl font-extrabold text-[#18141A]">
              Donation Frequently Asked Questions
            </h2>
            <Accordion
              items={faqs.map((f, i) => ({
                id: f.id || String(i),
                title: f.question,
                content: f.answer,
              }))}
            />
          </div>
        )}
      </div>
    </div>
  )
}
