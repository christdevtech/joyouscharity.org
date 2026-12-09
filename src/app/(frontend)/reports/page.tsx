import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getReports } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { cn, formatDate, getMediaUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Newsletters, Progress Reports & Project Proposals (EN / FR)',
  description:
    'Download official Joyous Charity Organization newsletters, progress reports, and project budget proposals in English and French.',
  path: '/reports',
})

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; highlight?: string }>
}) {
  const params = await searchParams
  const activeType = params.type || 'all'
  const highlightSlug = params.highlight || ''
  const reports = await getReports(activeType)

  const filters = [
    { key: 'all', label: 'All Publications' },
    { key: 'newsletter', label: 'Newsletters' },
    { key: 'progress-report', label: 'Progress & Annual Reports' },
    { key: 'project-proposal', label: 'Project Proposals' },
  ]

  return (
    <div>
      <AnimatedShapeBackdrop theme="geometric-rings" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="file-text" size={14} />
              Transparency &amp; Accountability
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              Newsletters, Reports &amp; Proposals
            </h1>
            <p className="mt-4 text-base text-white/85">
              Every edition clearly titled, dated, and available for direct PDF download in English
              and French.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
          {filters.map((f) => (
            <Link
              key={f.key}
              href={f.key === 'all' ? '/reports' : `/reports?type=${f.key}`}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-bold transition',
                activeType === f.key
                  ? 'bg-[#A20019] text-white shadow'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
              )}
            >
              {f.label}
            </Link>
          ))}
        </div>

        {reports.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center text-sm text-neutral-500">
            No reports published in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((rep, idx) => {
              const cover = getMediaUrl(rep.coverImage)
              const pdf =
                typeof rep.pdfFile === 'object' && rep.pdfFile !== null
                  ? (rep.pdfFile as { url?: string | null; filesize?: number | null })
                  : null
              const isHighlighted = highlightSlug && rep.slug === highlightSlug
              const sizeKb = pdf?.filesize ? Math.round(pdf.filesize / 1024) : null
              const sizeLabel =
                sizeKb && sizeKb >= 1024
                  ? `${(sizeKb / 1024).toFixed(1)} MB`
                  : sizeKb
                    ? `${sizeKb} KB`
                    : ''

              return (
                <Reveal key={rep.id} delay={(idx % 3) * 0.05}>
                  <article
                    className={cn(
                      'flex h-full flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl',
                      isHighlighted
                        ? 'border-[#A20019] ring-2 ring-[#A20019]/30'
                        : 'border-neutral-200/80',
                    )}
                  >
                    {cover ? (
                      <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={cover.url} alt={rep.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[#A20019] to-[#7A0013] text-white/90">
                        <AppIcon name="file-text" size={44} />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#FDF2F4] px-3 py-1 text-[11px] font-bold uppercase text-[#A20019]">
                          {rep.documentType.replace('-', ' ')}
                        </span>
                        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#0E7C4B]">
                          {rep.language === 'fr' ? 'Français (FR)' : 'English (EN)'}
                        </span>
                      </div>

                      <h2 className="mt-4 font-display text-lg font-extrabold text-[#18141A]">
                        {rep.title}
                      </h2>

                      {(rep.periodLabel || rep.publishedDate) && (
                        <div className="mt-1 text-xs font-semibold text-neutral-500">
                          {rep.periodLabel || formatDate(rep.publishedDate)}
                        </div>
                      )}

                      {rep.summary && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#524B57]">{rep.summary}</p>
                      )}

                      {pdf?.url && (
                        <a
                          href={pdf.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-shimmer mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#A20019] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#7A0013] mt-6"
                        >
                          <AppIcon name="download" size={15} />
                          <span>
                            {rep.language === 'fr' ? 'Télécharger PDF' : 'Download PDF'}
                            {sizeLabel ? ` (${sizeLabel})` : ''}
                          </span>
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
