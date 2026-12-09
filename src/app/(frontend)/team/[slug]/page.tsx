import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { TeamMemberCard } from '@/components/Team/TeamMemberCard'
import { getSiteGlobals, getTeamMemberBySlug, getTeamMembers } from '@/lib/cms/queries'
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
  const decodedSlug = decodeURIComponent(slug)
  const [member, allMembers] = await Promise.all([
    getTeamMemberBySlug(decodedSlug),
    getTeamMembers({ limit: 60 }),
  ])
  if (!member) notFound()

  const photo = getMediaUrl(member.photo)
  const currentIdx = allMembers.findIndex((m) => m.id === member.id)
  const prevMember =
    allMembers.length > 1
      ? allMembers[(currentIdx - 1 + allMembers.length) % allMembers.length]
      : null
  const nextMember =
    allMembers.length > 1 ? allMembers[(currentIdx + 1) % allMembers.length] : null

  // Prioritize peers from the same role group, then fill up to 8 other team profiles for effortless browsing
  const otherMembers = [
    ...allMembers.filter((m) => m.id !== member.id && m.group === member.group),
    ...allMembers.filter((m) => m.id !== member.id && m.group !== member.group),
  ].slice(0, 8)

  return (
    <div>
      <AnimatedShapeBackdrop theme="geometric-rings" className="py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/team"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] hover:underline"
          >
            ← Back to Team &amp; Ambassadors
          </Link>
          <div className="mt-7 flex flex-col items-center gap-8 text-center sm:flex-row sm:text-left">
            <div className="h-52 w-52 shrink-0 overflow-hidden rounded-3xl border-4 border-white/25 bg-white/10 shadow-2xl sm:h-60 sm:w-56">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.url}
                  alt={member.name}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/70">
                  <AppIcon name="users" size={60} />
                </div>
              )}
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#0E7C4B] px-3.5 py-1 text-xs font-bold text-white">
                {member.position}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-5xl">
                {member.name}
              </h1>
              {member.location && (
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-sm text-white/85">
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
        {/* Quick Previous / Next Team Member Bar */}
        {(prevMember || nextMember) && (
          <div className="flex flex-col gap-3 border-t border-neutral-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
            {prevMember ? (
              <Link
                href={`/team/${prevMember.slug}`}
                className="group inline-flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-left transition hover:border-[#A20019]/40 hover:shadow-md"
              >
                <span className="text-sm font-bold text-[#A20019]">←</span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Previous Profile
                  </div>
                  <div className="font-display text-sm font-bold text-[#18141A] group-hover:text-[#A20019]">
                    {prevMember.name}
                  </div>
                </div>
              </Link>
            ) : (
              <span />
            )}

            {nextMember && (
              <Link
                href={`/team/${nextMember.slug}`}
                className="group inline-flex items-center justify-end gap-2 rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-right transition hover:border-[#A20019]/40 hover:shadow-md"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Next Profile
                  </div>
                  <div className="font-display text-sm font-bold text-[#18141A] group-hover:text-[#A20019]">
                    {nextMember.name}
                  </div>
                </div>
                <span className="text-sm font-bold text-[#A20019]">→</span>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* More Team Members & Ambassadors Section */}
      {otherMembers.length > 0 && (
        <section className="border-t border-neutral-200/80 bg-[#FAF8F5] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                  Meet More of the Team
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#18141A] sm:text-3xl">
                  Other Team Members &amp; Ambassadors
                </h2>
              </div>
              <Link
                href="/team"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#A20019] px-5 py-2.5 text-xs font-bold text-[#A20019] transition hover:bg-[#A20019] hover:text-white"
              >
                <span>View All Team Members</span>
                <AppIcon name="arrow-right" size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {otherMembers.map((other, idx) => (
                <Reveal key={other.id} delay={(idx % 4) * 0.05}>
                  <TeamMemberCard member={other} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
