import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getSiteGlobals, getTeamMemberBySlug } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const [member, { siteSettings }] = await Promise.all([
    getTeamMemberBySlug(decodeURIComponent(slug)),
    getSiteGlobals(),
  ])
  if (!member) return { title: 'Team Member Not Found' }
  return buildSeoMetadata({
    title: `${member.name} — ${member.position}`,
    description:
      member.bio || member.testimonial || `${member.name}, ${member.position} at Joyous Charity Organization.`,
    path: `/team/${member.slug}`,
    type: 'profile',
    imageCandidates: [member.photo, siteSettings?.defaultOgImage],
    imageAlt: `${member.name} — ${member.position}`,
    siteSettings,
  })
}

export default async function TeamMemberDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const member = await getTeamMemberBySlug(decodeURIComponent(slug))
  if (!member) notFound()

  const photo = getMediaUrl(member.photo)

  return (
    <div>
      <AnimatedShapeBackdrop theme="geometric-rings" className="py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/team"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] hover:underline"
          >
            ← Back to Team &amp; Ambassadors
          </Link>
          <div className="mt-6 flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div className="h-36 w-36 shrink-0 overflow-hidden rounded-full border-4 border-white/25 bg-white/10 shadow-2xl">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo.url} alt={member.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/70">
                  <AppIcon name="users" size={48} />
                </div>
              )}
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#0E7C4B] px-3.5 py-1 text-xs font-bold text-white">
                {member.position}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
                {member.name}
              </h1>
              {member.location && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/80">
                  <AppIcon name="map-pin" size={15} />
                  {member.location}
                </p>
              )}
            </div>
          </div>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {member.qualifications && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0E7C4B]">
              Qualifications &amp; Expertise
            </div>
            <p className="mt-1 text-sm font-medium text-[#18141A]">{member.qualifications}</p>
          </div>
        )}

        {member.bio && (
          <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-xs">
            <h2 className="font-display text-xl font-extrabold text-[#18141A]">Biography</h2>
            <p className="mt-3 text-base leading-relaxed text-[#524B57] whitespace-pre-line">
              {member.bio}
            </p>
          </div>
        )}

        {member.testimonial && (
          <blockquote className="rounded-3xl border-l-4 border-[#A20019] bg-[#FDF2F4] p-7">
            <div className="text-xs font-bold uppercase tracking-wider text-[#A20019]">
              Reflection on Joyous Charity
            </div>
            <p className="mt-2 text-base leading-relaxed italic text-[#18141A]">
              &ldquo;{member.testimonial}&rdquo;
            </p>
          </blockquote>
        )}

        {(member.website || member.phone) && (
          <div className="flex flex-wrap gap-3">
            {member.website && (
              <a
                href={member.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#A20019] px-5 py-2.5 text-xs font-bold text-white"
              >
                <AppIcon name="external-link" size={14} />
                <span>Visit Website</span>
              </a>
            )}
            {member.phone && (
              <a
                href={`tel:${member.phone.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold text-[#18141A]"
              >
                <AppIcon name="phone" size={14} />
                <span>{member.phone}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
