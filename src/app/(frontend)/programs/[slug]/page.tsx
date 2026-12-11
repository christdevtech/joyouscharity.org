import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { AnimatedProgressBar, Reveal } from '@/components/motion/Reveal'
import { ClusterGallery } from '@/components/Gallery/ClusterGallery'
import type { GalleryMediaItem } from '@/components/Gallery/LightboxModal'
import { CamerPayDonateWidget } from '@/components/Donations/CamerPayDonateWidget'
import { RichText } from '@/components/RichText/RichText'
import { AppIcon } from '@/components/Icons/AppIcon'
import { SocialShareBar } from '@/components/Icons/SocialShareBar'
import { getProgramBySlug, getPrograms, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { formatCurrency, getMediaUrl, mapPublicR2Url } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [program, { siteSettings }] = await Promise.all([
    getProgramBySlug(decodeURIComponent(slug)),
    getSiteGlobals(),
  ])
  if (!program) return { title: 'Program Not Found' }
  return buildSeoMetadata({
    title: program.meta?.title || program.title,
    description: program.meta?.description || program.summary,
    path: `/programs/${program.slug}`,
    imageCandidates: [program.meta?.image, program.heroImage, siteSettings?.defaultOgImage],
    imageAlt: program.title,
    siteSettings,
  })
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [program, allPrograms, { donationSettings }] = await Promise.all([
    getProgramBySlug(decodeURIComponent(slug)),
    getPrograms({ limit: 20 }),
    getSiteGlobals(),
  ])

  if (!program) notFound()

  const hero = getMediaUrl(program.heroImage)
  const target = Number(program.financialTarget || 0)
  const raised = Number(program.amountRaised || 0)
  const donors = Number(program.donorCount || 0)
  const proposal =
    typeof program.relatedProposal === 'object' && program.relatedProposal !== null
      ? (program.relatedProposal as { url?: string | null; title?: string | null })
      : null

  const galleryItems: GalleryMediaItem[] = []
  ;(program.gallery || []).forEach((g, idx) => {
    const m = getMediaUrl(g.image)
    if (m) {
      galleryItems.push({
        id: g.id || `prog-gal-${idx}`,
        url: m.url,
        alt: m.alt,
        caption: g.caption || undefined,
        isVideo: m.mimeType?.startsWith('video/'),
      })
    }
  })

  const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(/\/$/, '')
  const canonicalUrl = `${siteUrl}/programs/${program.slug}`

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] hover:underline"
          >
            ← Back to Programs &amp; Campaigns
          </Link>

          <div className="mt-5 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                {program.isFundraisingOpen && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7C4B] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#FDE68A]" />
                    Active Fundraising
                  </span>
                )}
                {program.fundraisingCadence && (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold capitalize text-white">
                    {program.fundraisingCadence.replace('-', ' ')}
                  </span>
                )}
                {program.location && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90">
                    <AppIcon name="map-pin" size={13} />
                    {program.location}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl">
                {program.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-white/85">{program.summary}</p>
            </Reveal>

            {hero && (
              <Reveal delay={0.12} className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hero.url}
                    alt={hero.alt}
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Story & Zoom Lightbox Gallery */}
          <div className="lg:col-span-7">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
              <SocialShareBar title={program.title} summary={program.summary} url={canonicalUrl} />
              {proposal?.url && (
                <a
                  href={mapPublicR2Url(proposal.url) || proposal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FDF2F4] px-4 py-2 text-xs font-bold text-[#A20019] hover:bg-[#A20019] hover:text-white"
                >
                  <AppIcon name="download" size={14} />
                  <span>Download Budget / Proposal PDF</span>
                </a>
              )}
            </div>

            <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-8">
              <RichText data={program.content} />
            </div>

            {galleryItems.length > 0 && (
              <ClusterGallery
                title={`Field Photos — ${program.title}`}
                items={galleryItems}
                layout="mosaic"
              />
            )}
          </div>

          {/* Sticky Right Fundraising Progress + Direct CamerPay Checkout */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="sticky top-24 space-y-6">
              {target > 0 && (
                <div className="rounded-3xl border border-[#A20019]/20 bg-white p-6 shadow-lg">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                        Total Raised
                      </div>
                      <div className="font-display text-3xl font-extrabold text-[#18141A]">
                        {formatCurrency(raised, 'USD')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                        Campaign Goal
                      </div>
                      <div className="font-display text-xl font-bold text-[#0E7C4B]">
                        {formatCurrency(target, 'USD')}
                      </div>
                    </div>
                  </div>
                  <AnimatedProgressBar raised={raised} target={target} showPercentBadge className="mt-4" />
                  <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                    <span>{donors} verified supporters</span>
                    {program.dateOfExecution && <span>Timeline: {program.dateOfExecution}</span>}
                  </div>
                </div>
              )}

              <CamerPayDonateWidget
                campaigns={allPrograms}
                donationSettings={donationSettings}
                initialCampaignSlug={program.slug || undefined}
                compact
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
