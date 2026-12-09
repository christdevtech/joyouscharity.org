import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { AnimatedCounter, Reveal } from '@/components/motion/Reveal'
import { CampaignCard } from '@/components/Fundraising/CampaignCard'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getPageBySlug, getPartners, getPosts, getPrograms, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { formatDate, getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const [cmsHome, { siteSettings }] = await Promise.all([getPageBySlug('home'), getSiteGlobals()])
  const orgName = siteSettings?.organizationName || 'Joyous Charity Organization'
  const slogan = siteSettings?.slogan || "Let's Smile Together"
  return buildSeoMetadata({
    title: cmsHome?.meta?.title || `${orgName} — ${slogan}`,
    absoluteTitle: cmsHome?.meta?.title || `${orgName} — ${slogan}`,
    description: cmsHome?.meta?.description,
    path: '/',
    imageCandidates: [cmsHome?.meta?.image, siteSettings?.defaultOgImage],
    siteSettings,
  })
}

export default async function HomePage() {
  const cmsHome = await getPageBySlug('home')

  // If the Homepage exists in Payload CMS, render its fully editable blocks!
  if (cmsHome?.layout && cmsHome.layout.length > 0) {
    return <RenderBlocks blocks={cmsHome.layout} />
  }

  // Polished editorial fallback homepage while D1 is being seeded
  const [fundraisingCampaigns, allPrograms, postsRes, partners] = await Promise.all([
    getPrograms({ fundraisingOnly: true, limit: 6 }),
    getPrograms({ limit: 6 }),
    getPosts({ limit: 3 }),
    getPartners(),
  ])

  const showcasePrograms = fundraisingCampaigns.length > 0 ? fundraisingCampaigns : allPrograms

  return (
    <div>
      {/* Mission Hero with Animated Organic & Geometric Shapes */}
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#FDE68A] backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" />
                Let&apos;s Smile Together · Cameroon NGO
              </span>
              <h1 className="mt-6 font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Empowering Orphans, Youths &amp; Persons with Disabilities to Thrive
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                Rooted in Molyko-Buea, Cameroon since 2018, Joyous Charity Organization brings
                scholarships, daily orphanage nutrition, clean water, reusable sanitary pads,
                sustainable agriculture, and vocational tools to vulnerable communities.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/donate"
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-display text-sm font-extrabold text-[#A20019] shadow-xl transition hover:-translate-y-0.5"
                >
                  <AppIcon name="hand-heart" size={18} />
                  <span>Fund an Active Campaign</span>
                </Link>
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-4 font-display text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <AppIcon name="compass" size={18} />
                  <span>Explore Our Programs</span>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.18} className="mt-14 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
              {[
                { val: 2018, suffix: '', label: 'Founded in Buea' },
                { val: 95000, suffix: '+', label: 'Youths Goal by 2035' },
                { val: 8, suffix: '+', label: 'Core Impact Pillars' },
                { val: 24, suffix: '+', label: 'Team & Ambassadors' },
              ].map((st) => (
                <div key={st.label}>
                  <div className="font-display text-3xl font-extrabold text-[#FDE68A]">
                    <AnimatedCounter value={st.val} suffix={st.suffix} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-white/75">{st.label}</div>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </AnimatedShapeBackdrop>

      {/* Active Fundraising Campaigns Showcase */}
      {showcasePrograms.length > 0 && (
        <section className="bg-[#FAF8F5] py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#A20019]">
                  <AppIcon name="coins" size={14} />
                  Active Fundraising &amp; Causes
                </span>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                  Current Projects You Can Support Today
                </h2>
              </div>
              <Link
                href="/programs"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A20019] hover:underline"
              >
                <span>See All Programs</span>
                <AppIcon name="arrow-right" size={15} />
              </Link>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {showcasePrograms.map((p, idx) => (
                <Reveal key={p.id} delay={(idx % 3) * 0.08}>
                  <CampaignCard program={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Field Updates */}
      {postsRes.docs.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7C4B]">
                  From the Field
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A]">
                  Recent Stories &amp; Outreaches
                </h2>
              </div>
              <Link href="/news" className="text-sm font-bold text-[#A20019] hover:underline">
                All Stories →
              </Link>
            </Reveal>
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
              {postsRes.docs.map((post) => {
                const hero = getMediaUrl(post.heroImage)
                return (
                  <Link
                    key={post.id}
                    href={`/news/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
                      {hero && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={hero.url}
                          alt={hero.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="p-6">
                      <div className="text-xs font-semibold text-[#0E7C4B]">
                        {formatDate(post.publishedAt || post.createdAt)}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-[#18141A] group-hover:text-[#A20019]">
                        {post.title}
                      </h3>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Partners */}
      {partners.length > 0 && (
        <section className="bg-[#FAF8F5] py-16">
          <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7C4B]">
              Trusted Collaborations
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#18141A]">
              Our Partners &amp; Sponsors
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {partners.map((pt) => {
                const logo = getMediaUrl(pt.logo)
                return (
                  <div
                    key={pt.id}
                    className="flex h-24 items-center justify-center rounded-2xl border border-neutral-200 bg-white p-4"
                  >
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo.url} alt={pt.name} className="max-h-14 object-contain" />
                    ) : (
                      <span className="font-display text-sm font-bold">{pt.name}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
