import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getPageBySlug, getPartners } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'About Joyous Charity Organization',
  description:
    'Founded in 2018 by Atud Clovis Tendong and legalized in Cameroon (N°442/G. 37/C84/VOL I/SAAJP), discover our story, mission, vision, focus areas, and partners.',
  path: '/about',
})

const FOCUS_PILLARS = [
  {
    icon: 'sparkles',
    title: 'Talent Nurturing',
    desc: 'Helping orphans and vulnerable youths discover, develop, and express their God-given talents with pride.',
  },
  {
    icon: 'compass',
    title: 'Career Drilling & Guidance',
    desc: 'Committed to educating and orientating over 95,000 youths on career and destiny paths before 2035.',
  },
  {
    icon: 'briefcase',
    title: 'Entrepreneurial Development',
    desc: 'Equipping youths, widows, and women with startup capital, sewing machines, and practical business mentorship.',
  },
  {
    icon: 'sprout',
    title: 'Agricultural Self-Sustainability',
    desc: 'Teaching orphanages and vulnerable communities to grow plantains, pawpaw, cassava, maize, and poultry.',
  },
  {
    icon: 'accessibility',
    title: 'Disability Inclusion & Dignity',
    desc: 'Advocating for persons living with disabilities—proving daily that disability is never inability.',
  },
  {
    icon: 'sun',
    title: 'Spiritual & Psychosocial Care',
    desc: 'Sharing free Bibles, moral mentorship, counseling, and trauma-informed community care.',
  },
]

export default async function AboutPage() {
  const cmsAbout = await getPageBySlug('about')
  if (cmsAbout?.layout && cmsAbout.layout.length > 0) {
    return <RenderBlocks blocks={cmsAbout.layout} />
  }

  const partners = await getPartners()

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="award" size={14} />
              Legalized Cameroon NGO · N°442/G. 37/C84/VOL I/SAAJP
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              Love · Transformation · Greatness
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/85 sm:text-lg">
              Started in May 2018 by founder Atud Clovis Tendong out of lived experience as an
              orphan, Joyous Charity Organization was officially legalized as a Civil Society
              Organization on June 8, 2021 in Buea, Cameroon.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Reveal className="rounded-3xl border border-[#A20019]/20 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019]">
              <AppIcon name="target" size={24} />
            </div>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-[#18141A]">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#524B57]">
              To inspire, encourage, nurture, transform, and illuminate the minds of orphans,
              youths, widows, internally displaced persons, and persons with disabilities in
              Cameroon through humanitarian outreach, education, entrepreneurial skills, and
              sustainable community programs.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#0E7C4B]">
              <AppIcon name="compass" size={24} />
            </div>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-[#18141A]">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#524B57]">
              A compassionate society where poverty and hunger are eradicated, every vulnerable
              child accesses quality education and dignity, and empowered youths build thriving,
              self-sustaining communities aligned with the UN Sustainable Development Goals.
            </p>
          </Reveal>
        </div>

        {/* 6 Focus Pillars */}
        <div className="mt-16">
          <h2 className="text-center font-display text-3xl font-extrabold text-[#18141A]">
            Our Core Focus Pillars
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FOCUS_PILLARS.map((p, idx) => (
              <Reveal
                key={p.title}
                delay={idx * 0.05}
                className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019]">
                  <AppIcon name={p.icon} size={22} />
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#18141A]">{p.title}</h3>
                <p className="mt-2 text-sm text-[#524B57]">{p.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Quick Link to Team & Reports */}
        <div className="mt-16 flex flex-wrap justify-center gap-4">
          <Link
            href="/team"
            className="inline-flex items-center gap-2 rounded-full bg-[#A20019] px-7 py-3.5 text-sm font-bold text-white"
          >
            <AppIcon name="users" size={17} />
            <span>Meet Our 24+ Team &amp; Ambassadors</span>
          </Link>
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-7 py-3.5 text-sm font-bold text-[#18141A]"
          >
            <AppIcon name="file-text" size={17} />
            <span>Read Our Newsletters &amp; Reports</span>
          </Link>
        </div>

        {partners.length > 0 && (
          <div id="partners" className="mt-20 border-t border-neutral-200 pt-14 text-center">
            <h2 className="font-display text-2xl font-extrabold text-[#18141A]">
              Partners &amp; Collaborators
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
        )}
      </section>
    </div>
  )
}
