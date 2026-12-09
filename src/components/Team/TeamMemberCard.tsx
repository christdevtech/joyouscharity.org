import React from 'react'
import Link from 'next/link'
import type { TeamMember } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getMediaUrl } from '@/lib/utils'

/**
 * Reusable single-source-of-truth Team Member Card with a large, clear portrait frame
 * (`object-cover object-top` so faces are always prominently framed and recognizable).
 * Used across `/team`, CMS `teamGrid` blocks, and "Meet More Team Members" on `/team/[slug]`.
 */
export const TeamMemberCard: React.FC<{ member: TeamMember }> = ({ member }) => {
  const photo = getMediaUrl(member.photo)

  return (
    <Link
      href={`/team/${member.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[#A20019]/35 hover:shadow-xl"
    >
      {/* Generous Portrait Frame so every team member is immediately recognizable */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-gradient-to-br from-[#FDF2F4] to-[#FAF8F5]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.url}
            alt={photo.alt || member.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#A20019]/60">
            <AppIcon name="users" size={52} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
      </div>

      {/* Member Info */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg leading-snug font-extrabold text-[#18141A] transition group-hover:text-[#A20019]">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-bold text-[#0E7C4B]">{member.position}</p>
        {member.location && (
          <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-neutral-500">
            <AppIcon name="map-pin" size={12} className="shrink-0 text-neutral-400" />
            <span className="truncate">{member.location}</span>
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-[#A20019] opacity-85 transition group-hover:translate-x-0.5 group-hover:opacity-100">
          View Profile →
        </span>
      </div>
    </Link>
  )
}

export default TeamMemberCard
