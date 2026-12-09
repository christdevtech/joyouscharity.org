import React from 'react'
import Link from 'next/link'
import type { Program } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { AnimatedProgressBar } from '@/components/motion/Reveal'
import { formatCurrency, getMediaUrl } from '@/lib/utils'

const CADENCE_LABELS: Record<string, string> = {
  weekly: 'Weekly Drive',
  monthly: 'Monthly Campaign',
  quarterly: 'Quarterly Campaign',
  yearly: 'Yearly Campaign',
  'one-time': 'Project Goal',
  ongoing: 'Ongoing Initiative',
}

export const CampaignCard: React.FC<{ program: Program }> = ({ program }) => {
  const hero = getMediaUrl(program.heroImage)
  const target = Number(program.financialTarget || 0)
  const raised = Number(program.amountRaised || 0)
  const donors = Number(program.donorCount || 0)
  const isFundraising = Boolean(program.isFundraisingOpen && target > 0)
  const pct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0
  const cadenceLabel = CADENCE_LABELS[program.fundraisingCadence || 'ongoing'] || 'Program'

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#A20019]/30 hover:shadow-xl hover:shadow-[#A20019]/[0.07]">
      {/* Image Header */}
      <Link href={`/programs/${program.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#18141A]">
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hero.url}
            alt={hero.alt}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#A20019] to-[#0E7C4B] text-white/80">
            <AppIcon name={program.icon || 'hand-heart'} size={52} />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          {isFundraising && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A20019] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F0B940]" />
              Fundraising Open
            </span>
          )}
          <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {cadenceLabel}
          </span>
        </div>

        {/* Icon Emblem */}
        <div className="absolute right-3.5 bottom-3.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-[#A20019] shadow-lg backdrop-blur-sm">
          <AppIcon name={program.icon || 'hand-heart'} size={22} />
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-6">
        {program.location && (
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#0E7C4B]">
            <AppIcon name="map-pin" size={13} />
            <span>{program.location}</span>
          </div>
        )}

        <Link href={`/programs/${program.slug}`}>
          <h3 className="font-display text-xl font-extrabold text-[#18141A] transition group-hover:text-[#A20019]">
            {program.title}
          </h3>
        </Link>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#524B57]">
          {program.summary}
        </p>

        {/* Live Fundraising Meter */}
        {target > 0 && (
          <div className="mt-5 rounded-2xl border border-neutral-100 bg-[#FAF8F5] p-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <div>
                <span className="font-display text-lg font-extrabold text-[#18141A]">
                  {formatCurrency(raised, 'USD')}
                </span>
                <span className="ml-1.5 text-xs font-medium text-neutral-500">
                  raised of {formatCurrency(target, 'USD')}
                </span>
              </div>
              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#0E7C4B]">
                {pct}%
              </span>
            </div>
            <AnimatedProgressBar raised={raised} target={target} />
            {donors > 0 && (
              <div className="mt-2 text-[11px] font-semibold text-neutral-500">
                {donors} {donors === 1 ? 'supporter' : 'supporters'} so far
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2.5 pt-5">
          {isFundraising || target > 0 ? (
            <Link
              href={`/donate?campaign=${encodeURIComponent(program.slug || '')}`}
              className="btn-shimmer inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#A20019] to-[#c8102e] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:shadow-md"
            >
              <AppIcon name="hand-heart" size={15} />
              <span>Donate</span>
            </Link>
          ) : null}
          <Link
            href={`/programs/${program.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-bold text-[#18141A] transition hover:border-[#A20019] hover:text-[#A20019]"
          >
            <span>Explore</span>
            <AppIcon name="arrow-right" size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}

export default CampaignCard
