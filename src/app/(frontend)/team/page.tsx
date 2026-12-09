import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getTeamMembers } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Our Team, Coordinators & International Ambassadors',
  description:
    'Meet the dedicated founders, coordinators, volunteers, and international ambassadors powering Joyous Charity Organization.',
  path: '/team',
})

const GROUPS = [
  { key: 'leadership', title: 'Founder & Executive Leadership' },
  { key: 'coordinators', title: 'Coordinators & Staff' },
  { key: 'ambassadors', title: 'International Ambassadors & Partners' },
  { key: 'volunteers', title: 'Volunteers' },
] as const

export default async function TeamPage() {
  const members = await getTeamMembers({ limit: 100 })

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="users" size={14} />
              Who We Are
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              The People Behind Every Smile
            </h1>
            <p className="mt-4 text-base text-white/85">
              From Buea, Cameroon to international ambassadors around the globe, our team serves
              with compassion, accountability, and heart.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {GROUPS.map((grp) => {
          const groupMembers = members.filter((m) => m.group === grp.key)
          if (groupMembers.length === 0) return null
          return (
            <section key={grp.key}>
              <h2 className="mb-7 font-display text-2xl font-extrabold text-[#18141A]">
                {grp.title}
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {groupMembers.map((m, idx) => {
                  const photo = getMediaUrl(m.photo)
                  return (
                    <Reveal key={m.id} delay={(idx % 4) * 0.05}>
                      <Link
                        href={`/team/${m.slug}`}
                        className="group flex h-full flex-col rounded-3xl border border-neutral-200/80 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#A20019]/35 hover:shadow-xl"
                      >
                        <div className="mx-auto h-32 w-32 overflow-hidden rounded-full ring-4 ring-[#FDF2F4]">
                          {photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={photo.url}
                              alt={photo.alt}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#FDF2F4] text-[#A20019]">
                              <AppIcon name="users" size={38} />
                            </div>
                          )}
                        </div>
                        <h3 className="mt-4 font-display text-lg font-extrabold text-[#18141A] group-hover:text-[#A20019]">
                          {m.name}
                        </h3>
                        <p className="mt-1 text-xs font-bold text-[#0E7C4B]">{m.position}</p>
                        {m.location && (
                          <p className="mt-1 text-xs text-neutral-500">{m.location}</p>
                        )}
                        <span className="mt-auto pt-4 text-xs font-bold text-[#A20019]">
                          View Profile →
                        </span>
                      </Link>
                    </Reveal>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
