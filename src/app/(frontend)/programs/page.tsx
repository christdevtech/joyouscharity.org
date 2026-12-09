import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { CampaignCard } from '@/components/Fundraising/CampaignCard'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getProgramCategories, getPrograms } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Programs & Active Fundraising Campaigns',
  description:
    'Explore Joyous Charity Organization’s active fundraising drives and ongoing programs across education, orphanage feeding, clean water, sanitary dignity, agriculture, women empowerment, and disability inclusion.',
  path: '/programs',
})

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; fundraising?: string }>
}) {
  const params = await searchParams
  const activeCategory = params.category || ''
  const fundraisingOnly = params.fundraising === 'open'

  const [programs, categories] = await Promise.all([
    getPrograms({
      categorySlug: activeCategory || undefined,
      fundraisingOnly,
      limit: 50,
    }),
    getProgramCategories(),
  ])

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="hand-heart" size={14} />
              Programs &amp; Active Fundraising
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              {fundraisingOnly
                ? 'Active Fundraising Campaigns Open Now'
                : 'Causes & Projects Transforming Lives'}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/85">
              Every project is rooted in transparency and measurable impact. Pick an active weekly,
              monthly, quarterly, or yearly fundraising goal to contribute directly via CamerPay,
              PayPal, WorldRemit, Mobile Money, or Bank Transfer.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/programs"
              className={cn(
                'rounded-full px-4 py-2 text-xs font-bold transition',
                !activeCategory && !fundraisingOnly
                  ? 'bg-[#A20019] text-white shadow'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
              )}
            >
              All Programs
            </Link>
            <Link
              href="/programs?fundraising=open"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                fundraisingOnly
                  ? 'bg-[#0E7C4B] text-white shadow'
                  : 'border border-emerald-200 bg-[#ECFDF5] text-[#0E7C4B] hover:bg-[#0E7C4B] hover:text-white',
              )}
            >
              <AppIcon name="coins" size={14} />
              <span>Open for Fundraising</span>
            </Link>
            {categories.map((cat) => {
              const active = activeCategory === cat.slug
              return (
                <Link
                  key={cat.id}
                  href={`/programs?category=${encodeURIComponent(cat.slug || '')}`}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                    active
                      ? 'bg-[#A20019] text-white shadow'
                      : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                  )}
                >
                  {cat.icon && <AppIcon name={cat.icon} size={13} />}
                  <span>{cat.title}</span>
                </Link>
              )
            })}
          </div>
        </div>

        {programs.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#18141A]">
              No programs match this filter yet.
            </p>
            <Link
              href="/programs"
              className="mt-4 inline-flex rounded-full bg-[#A20019] px-5 py-2.5 text-sm font-bold text-white"
            >
              View All Programs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {programs.map((program, idx) => (
              <Reveal key={program.id} delay={(idx % 3) * 0.06}>
                <CampaignCard program={program} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
