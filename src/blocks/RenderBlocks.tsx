import React from 'react'
import Link from 'next/link'
import type { Category, Form, Page, Program } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { AnimatedShapeBackdrop, type BackdropTheme } from '@/components/motion/AnimatedShapeBackdrop'
import { AnimatedCounter, Reveal } from '@/components/motion/Reveal'
import { ClusterGallery } from '@/components/Gallery/ClusterGallery'
import type { GalleryMediaItem } from '@/components/Gallery/LightboxModal'
import { HeroSlideshow, type HeroSlideItem } from '@/components/Hero/HeroSlideshow'
import { TestimonialsSlider } from '@/components/Testimonials/TestimonialsSlider'
import { CampaignCard } from '@/components/Fundraising/CampaignCard'
import { CamerPayDonateWidget } from '@/components/Donations/CamerPayDonateWidget'
import { ManualDonationChannels } from '@/components/Donations/ManualDonationChannels'
import { DynamicForm } from '@/components/Forms/DynamicForm'
import { FallbackContactForm } from '@/components/Forms/FallbackContactForm'
import { VolunteerWizard } from '@/components/Forms/VolunteerWizard'
import { RichText } from '@/components/RichText/RichText'
import { Accordion } from '@/components/ui/Accordion'
import {
  getContactForm,
  getGalleryMedia,
  getNewsCategories,
  getPartners,
  getPosts,
  getProgramCategories,
  getPrograms,
  getReports,
  getSiteGlobals,
  getTeamMembers,
  getTestimonials,
} from '@/lib/cms/queries'
import { cn, formatDate, getMediaUrl } from '@/lib/utils'

type LayoutBlock = NonNullable<Page['layout']>[number]

const GALLERY_ARCHIVE_CATEGORIES = [
  { key: 'all', label: 'All Moments', icon: 'camera' },
  { key: 'education', label: 'Education', icon: 'graduation-cap' },
  { key: 'orphanages', label: 'Orphanages', icon: 'baby' },
  { key: 'health', label: 'Free Pads & Health', icon: 'sanitary-dignity' },
  { key: 'agriculture', label: 'Agriculture', icon: 'sprout' },
  { key: 'empowerment', label: 'Women & Youth', icon: 'sewing-empowerment' },
  { key: 'disability', label: 'Disability Inclusion', icon: 'accessibility' },
  { key: 'events', label: 'Events', icon: 'sparkles' },
] as const

const TEAM_ROLE_GROUPS = [
  { key: 'leadership', title: 'Founder & Executive Leadership' },
  { key: 'coordinators', title: 'Coordinators & Staff' },
  { key: 'ambassadors', title: 'International Ambassadors & Partners' },
  { key: 'volunteers', title: 'Volunteers' },
] as const

const REPORT_TYPE_TABS = [
  { key: 'all', label: 'All Documents' },
  { key: 'newsletter', label: 'Newsletters' },
  { key: 'progress-report', label: 'Progress Reports' },
  { key: 'project-proposal', label: 'Project Proposals' },
] as const

const ctaButtonClass = (appearance?: string | null, darkSurface = true) => {
  switch (appearance) {
    case 'secondary':
      return 'bg-[#0E7C4B] text-white hover:bg-[#0a5e39] shadow-md'
    case 'outline':
      return darkSurface
        ? 'border border-white/35 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
        : 'border border-[#A20019] text-[#A20019] hover:bg-[#FDF2F4]'
    case 'ghost':
      return darkSurface ? 'text-white/90 hover:text-white underline' : 'text-[#A20019] underline'
    default:
      return darkSurface
        ? 'btn-shimmer bg-white text-[#A20019] shadow-lg hover:-translate-y-0.5'
        : 'btn-shimmer bg-gradient-to-r from-[#A20019] to-[#c8102e] text-white shadow-md hover:-translate-y-0.5'
  }
}

export const RenderBlocks: React.FC<{
  blocks?: LayoutBlock[] | null
  searchParams?: Record<string, string | undefined>
}> = async ({ blocks, searchParams = {} }) => {
  if (!blocks || blocks.length === 0) return null

  const { siteSettings, donationSettings } = await getSiteGlobals()

  return (
    <div>
      {await Promise.all(
        blocks.map(async (block, idx) => {
          const key = block.id || `${block.blockType}-${idx}`

          switch (block.blockType) {
            // 1. HERO SECTION (Multi-Slide Carousel OR Single View)
            case 'hero': {
              if (block.variant === 'slideshow' && Array.isArray(block.slides) && block.slides.length > 0) {
                const slides: HeroSlideItem[] = block.slides.map((s, sIdx) => ({
                  id: s.id || `slide-${sIdx}`,
                  tabLabel: s.tabLabel,
                  eyebrow: s.eyebrow,
                  headline: s.headline,
                  subheadline: s.subheadline,
                  backgroundTheme: (s.backgroundTheme as BackdropTheme) || 'merlot-aurora',
                  heroImage: getMediaUrl(s.heroMedia),
                  secondaryImage: getMediaUrl(s.secondaryMedia),
                  ctas: (s.ctas || []).map((cta, cIdx) => ({
                    id: cta.id || `cta-${cIdx}`,
                    icon: cta.icon,
                    label: cta.link?.label || 'Learn More',
                    url: cta.link?.url || '/donate',
                    appearance: cta.link?.appearance,
                    newTab: cta.link?.newTab,
                  })),
                }))

                return (
                  <HeroSlideshow
                    key={key}
                    slides={slides}
                    autoplaySeconds={typeof block.autoplaySeconds === 'number' ? block.autoplaySeconds : 6}
                    highlightStats={block.highlightStats || undefined}
                  />
                )
              }

              const theme = (block.backgroundTheme as BackdropTheme) || 'merlot-aurora'
              const isDark = theme !== 'warm-mesh'
              const heroMedia = getMediaUrl(block.heroMedia)
              const secondaryMedia = getMediaUrl(block.secondaryMedia)

              return (
                <AnimatedShapeBackdrop key={key} theme={theme} className="py-16 sm:py-24 lg:py-28">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div
                      className={cn(
                        'grid items-center gap-12',
                        block.variant === 'banner' ? 'grid-cols-1 max-w-3xl' : 'grid-cols-1 lg:grid-cols-12',
                      )}
                    >
                      <Reveal className={block.variant === 'banner' ? '' : 'lg:col-span-7'}>
                        {block.eyebrow && (
                          <span
                            className={cn(
                              'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em]',
                              isDark
                                ? 'border border-white/20 bg-white/10 text-[#FDE68A] backdrop-blur-md'
                                : 'bg-[#FDF2F4] text-[#A20019]',
                            )}
                          >
                            <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" />
                            {block.eyebrow}
                          </span>
                        )}

                        <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                          {block.headline}
                        </h1>

                        {block.subheadline && (
                          <p
                            className={cn(
                              'mt-5 max-w-2xl text-base leading-relaxed sm:text-lg',
                              isDark ? 'text-white/85' : 'text-[#524B57]',
                            )}
                          >
                            {block.subheadline}
                          </p>
                        )}

                        {block.ctas && block.ctas.length > 0 && (
                          <div className="mt-8 flex flex-wrap items-center gap-3.5">
                            {block.ctas.map((cta, cIdx) => (
                              <Link
                                key={cta.id || cIdx}
                                href={cta.link?.url || '/donate'}
                                target={cta.link?.newTab ? '_blank' : undefined}
                                className={cn(
                                  'inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-extrabold transition',
                                  ctaButtonClass(cta.link?.appearance, isDark),
                                )}
                              >
                                {cta.icon && <AppIcon name={cta.icon} size={17} />}
                                <span>{cta.link?.label || 'Learn More'}</span>
                              </Link>
                            ))}
                          </div>
                        )}

                        {block.highlightStats && block.highlightStats.length > 0 && (
                          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/15 pt-7 sm:grid-cols-4">
                            {block.highlightStats.map((st, sIdx) => (
                              <div key={st.id || sIdx}>
                                <div className="font-display text-2xl font-extrabold text-[#FDE68A]">
                                  {st.value}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-white/75">
                                  {st.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </Reveal>

                      {block.variant !== 'banner' && heroMedia && (
                        <Reveal delay={0.14} direction="left" className="relative lg:col-span-5">
                          <div className="relative">
                            <div className="overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 shadow-2xl backdrop-blur-md">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={heroMedia.url}
                                alt={heroMedia.alt}
                                className="aspect-[4/3] w-full rounded-2xl object-cover"
                              />
                            </div>
                            {secondaryMedia && (
                              <div className="hidden overflow-hidden rounded-2xl border-4 border-white shadow-2xl sm:block sm:absolute sm:-bottom-8 sm:-left-8 sm:w-44">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={secondaryMedia.url}
                                  alt={secondaryMedia.alt}
                                  className="aspect-square w-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </Reveal>
                      )}
                    </div>
                  </div>
                </AnimatedShapeBackdrop>
              )
            }

            // 2. ACTIVE FUNDRAISING CAMPAIGNS
            case 'activeFundraising': {
              let campaigns: Program[] = []
              if (block.populateBy === 'selection' && Array.isArray(block.selectedCampaigns)) {
                campaigns = block.selectedCampaigns.filter(
                  (c): c is Program => typeof c === 'object' && c !== null,
                )
              } else {
                campaigns = await getPrograms({ fundraisingOnly: true, limit: block.limit || 6 })
              }
              if (campaigns.length === 0) return null

              return (
                <section key={key} className="bg-[#FAF8F5] py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div className="max-w-2xl">
                        {block.eyebrow && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#A20019]">
                            <AppIcon name="coins" size={14} />
                            {block.eyebrow}
                          </span>
                        )}
                        <h2 className="mt-3 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                          {block.heading}
                        </h2>
                        {block.subheading && (
                          <p className="mt-2.5 text-base text-[#524B57]">{block.subheading}</p>
                        )}
                      </div>
                      <Link
                        href="/programs?fundraising=open"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#A20019] px-5 py-2.5 text-sm font-bold text-[#A20019] transition hover:bg-[#A20019] hover:text-white"
                      >
                        <span>View All Campaigns</span>
                        <AppIcon name="arrow-right" size={15} />
                      </Link>
                    </Reveal>

                    <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                      {campaigns.map((program, pIdx) => (
                        <Reveal key={program.id} delay={pIdx * 0.07}>
                          <CampaignCard program={program} />
                        </Reveal>
                      ))}
                    </div>
                  </div>
                </section>
              )
            }

            // 3. ANIMATED IMPACT COUNTERS
            case 'impactStats': {
              const backdropTheme: BackdropTheme =
                block.theme === 'ivory'
                  ? 'warm-mesh'
                  : block.theme === 'emerald'
                    ? 'emerald-waves'
                    : 'merlot-aurora'
              const isDark = backdropTheme !== 'warm-mesh'

              return (
                <AnimatedShapeBackdrop key={key} theme={backdropTheme} className="py-16 sm:py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
                        {block.eyebrow && (
                          <div
                            className={cn(
                              'text-xs font-bold uppercase tracking-[0.16em]',
                              isDark ? 'text-[#FDE68A]' : 'text-[#A20019]',
                            )}
                          >
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                            {block.heading}
                          </h2>
                        )}
                      </Reveal>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {(block.stats || []).map((stat, sIdx) => (
                        <Reveal
                          key={stat.id || sIdx}
                          delay={sIdx * 0.08}
                          className={cn(
                            'rounded-3xl border p-6 text-center backdrop-blur-md transition hover:-translate-y-1',
                            isDark
                              ? 'border-white/15 bg-white/10'
                              : 'border-neutral-200 bg-white shadow-sm',
                          )}
                        >
                          <div
                            className={cn(
                              'mx-auto flex h-12 w-12 items-center justify-center rounded-2xl',
                              isDark
                                ? 'bg-white/15 text-[#FDE68A]'
                                : 'bg-[#FDF2F4] text-[#A20019]',
                            )}
                          >
                            <AppIcon name={stat.icon || 'trending-up'} size={24} />
                          </div>
                          <div className="mt-4 font-display text-4xl font-extrabold tracking-tight">
                            <AnimatedCounter
                              value={stat.value}
                              prefix={stat.prefix}
                              suffix={stat.suffix}
                            />
                          </div>
                          <div className="mt-1.5 font-display text-sm font-bold">{stat.label}</div>
                          {stat.detail && (
                            <p
                              className={cn(
                                'mt-1 text-xs',
                                isDark ? 'text-white/75' : 'text-neutral-500',
                              )}
                            >
                              {stat.detail}
                            </p>
                          )}
                        </Reveal>
                      ))}
                    </div>
                  </div>
                </AnimatedShapeBackdrop>
              )
            }

            // 4. PROGRAMS SHOWCASE GRID (Supports Interactive Category & Fundraising Filters)
            case 'programsGrid': {
              const activeCategory = block.showCategoryFilter ? searchParams.category || '' : ''
              const fundraisingOnly = block.showCategoryFilter && searchParams.fundraising === 'open'

              const [programs, programCategories] = await Promise.all([
                block.populateBy === 'selection' && Array.isArray(block.selectedPrograms)
                  ? Promise.resolve(
                      block.selectedPrograms.filter(
                        (p): p is Program => typeof p === 'object' && p !== null,
                      ),
                    )
                  : getPrograms({
                      categorySlug: activeCategory || undefined,
                      fundraisingOnly,
                      limit: block.limit || 24,
                    }),
                block.showCategoryFilter ? getProgramCategories() : Promise.resolve([]),
              ])

              return (
                <section key={key} className="bg-white py-16 sm:py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading || block.subheading) && (
                      <Reveal className="mx-auto mb-10 max-w-2xl text-center">
                        {block.eyebrow && (
                          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7C4B]">
                            {block.eyebrow}
                          </span>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                            {block.heading}
                          </h2>
                        )}
                        {block.subheading && (
                          <p className="mt-3 text-base text-[#524B57]">{block.subheading}</p>
                        )}
                      </Reveal>
                    )}

                    {block.showCategoryFilter && (
                      <div className="mb-10 flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-6">
                        <Link
                          href="/programs"
                          className={cn(
                            'rounded-full px-4 py-2 text-xs font-bold transition',
                            !activeCategory && !fundraisingOnly
                              ? 'bg-[#18141A] text-white'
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
                              : 'border border-emerald-200 bg-emerald-50 text-[#0E7C4B] hover:bg-[#0E7C4B] hover:text-white',
                          )}
                        >
                          <span className="h-2 w-2 rounded-full bg-current" />
                          Active Fundraising Only
                        </Link>
                        {programCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/programs?category=${encodeURIComponent(cat.slug || '')}`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                              activeCategory === cat.slug
                                ? 'bg-[#A20019] text-white'
                                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                            )}
                          >
                            {cat.icon && <AppIcon name={cat.icon} size={13} />}
                            <span>{cat.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {programs.length === 0 ? (
                      <div className="rounded-3xl border border-neutral-200 bg-[#FAF8F5] p-12 text-center text-sm text-neutral-500">
                        No programs match this filter yet. Try viewing{' '}
                        <Link href="/programs" className="font-bold text-[#A20019] underline">
                          all programs
                        </Link>
                        .
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                        {programs.map((program, pIdx) => (
                          <Reveal key={program.id} delay={(pIdx % 3) * 0.08}>
                            <CampaignCard program={program} />
                          </Reveal>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )
            }

            // 5. RICH CONTENT SECTION
            case 'content': {
              const bgClass =
                block.background === 'ivory'
                  ? 'bg-[#FAF8F5]'
                  : block.background === 'merlot-tint'
                    ? 'bg-[#FDF2F4]'
                    : block.background === 'emerald-tint'
                      ? 'bg-[#ECFDF5]'
                      : 'bg-white'

              return (
                <section key={key} className={cn('py-16 sm:py-20', bgClass)}>
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mb-10 max-w-3xl">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                            {block.heading}
                          </h2>
                        )}
                      </Reveal>
                    )}

                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                      {(block.columns || []).map((col, cIdx) => {
                        const colSpan =
                          col.size === 'half'
                            ? 'lg:col-span-6'
                            : col.size === 'twoThirds'
                              ? 'lg:col-span-8'
                              : col.size === 'oneThird'
                                ? 'lg:col-span-4'
                                : 'lg:col-span-12'
                        const media = getMediaUrl(col.media)

                        return (
                          <Reveal key={col.id || cIdx} delay={cIdx * 0.08} className={colSpan}>
                            {col.icon && (
                              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019]">
                                <AppIcon name={col.icon} size={22} />
                              </div>
                            )}
                            {col.columnTitle && (
                              <h3 className="mb-3 font-display text-2xl font-extrabold text-[#18141A]">
                                {col.columnTitle}
                              </h3>
                            )}
                            {media && (
                              <div className="mb-5 overflow-hidden rounded-3xl shadow-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={media.url}
                                  alt={media.alt}
                                  loading="lazy"
                                  className="w-full object-cover"
                                />
                              </div>
                            )}
                            <RichText data={col.richText} />
                            {col.enableLink && col.link?.url && (
                              <div className="mt-6">
                                <Link
                                  href={col.link.url}
                                  target={col.link.newTab ? '_blank' : undefined}
                                  className={cn(
                                    'inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition',
                                    ctaButtonClass(col.link.appearance, false),
                                  )}
                                >
                                  <span>{col.link.label}</span>
                                  <AppIcon name="arrow-right" size={15} />
                                </Link>
                              </div>
                            )}
                          </Reveal>
                        )
                      })}
                    </div>
                  </div>
                </section>
              )
            }

            // 6. FOCUS AREAS / PILLARS
            case 'focusAreas': {
              return (
                <section key={key} className="bg-[#FAF8F5] py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal className="mx-auto max-w-2xl text-center">
                      {block.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                          {block.eyebrow}
                        </div>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                        {block.heading}
                      </h2>
                      {block.subheading && (
                        <p className="mt-3 text-base text-[#524B57]">{block.subheading}</p>
                      )}
                    </Reveal>

                    {block.displayStyle === 'accordion' ? (
                      <div className="mx-auto mt-10 max-w-3xl">
                        <Accordion
                          items={(block.items || []).map((item, iIdx) => ({
                            id: item.id || String(iIdx),
                            title: item.title,
                            content: item.description,
                            icon: item.icon,
                          }))}
                        />
                      </div>
                    ) : (
                      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {(block.items || []).map((item, iIdx) => (
                          <Reveal
                            key={item.id || iIdx}
                            delay={iIdx * 0.06}
                            className="group rounded-3xl border border-neutral-200/80 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-[#A20019]/35 hover:shadow-xl"
                          >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019] transition group-hover:bg-[#A20019] group-hover:text-white">
                              <AppIcon name={item.icon || 'sparkles'} size={24} />
                            </div>
                            <h3 className="mt-5 font-display text-xl font-extrabold text-[#18141A]">
                              {item.title}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-[#524B57]">
                              {item.description}
                            </p>
                          </Reveal>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )
            }

            // 7. STANDALONE LIGHTBOX GALLERY BLOCK (Manual OR Public Archive w/ Category Filter)
            case 'mediaGallery': {
              const isPublicArchive = block.populateBy === 'public-archive'
              const activeGalleryCat = searchParams.category || 'all'

              let items: GalleryMediaItem[] = []
              if (isPublicArchive) {
                const mediaDocs = await getGalleryMedia(activeGalleryCat)
                items = mediaDocs
                  .filter((m) => Boolean(m.url))
                  .map((m) => ({
                    id: String(m.id),
                    url: m.url!,
                    alt: m.alt || 'Joyous Charity Field Moment',
                    caption: m.caption || m.alt || undefined,
                    isVideo: Boolean(m.mimeType?.startsWith('video/')),
                  }))
              } else {
                ;(block.items || []).forEach((it, i) => {
                  const m = getMediaUrl(it.media)
                  if (m) {
                    items.push({
                      id: it.id || `gal-${i}`,
                      url: m.url,
                      alt: m.alt,
                      caption: it.caption || undefined,
                      isVideo: m.mimeType?.startsWith('video/'),
                    })
                  }
                })
              }

              if (!isPublicArchive && items.length === 0) return null

              return (
                <section key={key} className="bg-white py-14 sm:py-16">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mb-8 max-w-2xl">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A]">
                            {block.heading}
                          </h2>
                        )}
                        {block.subheading && (
                          <p className="mt-2 text-sm text-[#524B57]">{block.subheading}</p>
                        )}
                      </Reveal>
                    )}

                    {isPublicArchive && (
                      <div className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
                        {GALLERY_ARCHIVE_CATEGORIES.map((c) => (
                          <Link
                            key={c.key}
                            href={c.key === 'all' ? '/gallery' : `/gallery?category=${c.key}`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                              activeGalleryCat === c.key
                                ? 'bg-[#A20019] text-white shadow'
                                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                            )}
                          >
                            <AppIcon name={c.icon} size={13} />
                            <span>{c.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {items.length === 0 ? (
                      <div className="rounded-3xl border border-neutral-200 bg-[#FAF8F5] p-12 text-center text-sm text-neutral-500">
                        No media items uploaded in this category yet.
                      </div>
                    ) : (
                      <ClusterGallery
                        items={items}
                        layout={
                          (block.layout as 'mosaic' | 'grid-3' | 'masonry') ||
                          (isPublicArchive ? 'grid-3' : 'mosaic')
                        }
                      />
                    )}
                  </div>
                </section>
              )
            }

            // 8. DONATION CHANNELS + CAMERPAY + IMPACT TIERS + FAQS BLOCK
            case 'donationChannels': {
              const campaigns = await getPrograms({ limit: 24 })
              const tiers = donationSettings?.impactTiers || []
              const faqs = donationSettings?.faqs || []
              const showCamerPay = block.showCamerPayCheckout !== false
              const showTiers = block.showImpactTiers !== false && tiers.length > 0

              return (
                <section key={key} id="donate" className="bg-[#FAF8F5] py-14 sm:py-16">
                  <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading || block.subheading) && (
                      <Reveal className="mx-auto max-w-2xl text-center">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                            {block.heading}
                          </h2>
                        )}
                        {block.subheading && (
                          <p className="mt-3 text-base text-[#524B57]">{block.subheading}</p>
                        )}
                      </Reveal>
                    )}

                    {(showCamerPay || showTiers) && (
                      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                        {showCamerPay && (
                          <div className={showTiers ? 'lg:col-span-7' : 'mx-auto w-full max-w-3xl lg:col-span-12'}>
                            <CamerPayDonateWidget
                              campaigns={campaigns}
                              donationSettings={donationSettings}
                              initialCampaignSlug={searchParams.campaign}
                            />
                          </div>
                        )}

                        {showTiers && (
                          <div className={cn('space-y-4', showCamerPay ? 'lg:col-span-5' : 'mx-auto w-full max-w-3xl lg:col-span-12')}>
                            <h2 className="font-display text-2xl font-extrabold text-[#18141A]">
                              {block.impactTiersHeading || 'What Your Generosity Funds'}
                            </h2>
                            {tiers.map((tier, tIdx) => (
                              <div
                                key={tier.id || tIdx}
                                className={cn(
                                  'flex items-start gap-4 rounded-2xl border p-5 transition',
                                  tier.featured
                                    ? 'border-[#A20019]/40 bg-[#FDF2F4]/70 shadow-sm'
                                    : 'border-neutral-200 bg-white',
                                )}
                              >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#A20019] text-white">
                                  <AppIcon name={tier.icon || 'hand-heart'} size={21} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-display text-lg font-extrabold text-[#A20019]">
                                      {tier.amount}
                                    </span>
                                    <span className="font-display text-base font-bold text-[#18141A]">
                                      — {tier.title}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-xs leading-relaxed text-[#524B57]">
                                    {tier.description}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {block.showManualChannels !== false && (
                      <div>
                        <h2 className="mb-6 font-display text-2xl font-extrabold text-[#18141A] sm:text-3xl">
                          {block.manualChannelsHeading || 'Direct Transfer & International Channels'}
                        </h2>
                        <ManualDonationChannels
                          donationSettings={donationSettings}
                          siteSettings={siteSettings}
                        />
                      </div>
                    )}

                    {block.showFaqs !== false && faqs.length > 0 && (
                      <div className="mx-auto max-w-3xl">
                        <h2 className="mb-6 text-center font-display text-2xl font-extrabold text-[#18141A]">
                          {block.faqsHeading || 'Donation Frequently Asked Questions'}
                        </h2>
                        <Accordion
                          items={faqs.map((f, i) => ({
                            id: f.id || String(i),
                            title: f.question,
                            content: f.answer,
                          }))}
                        />
                      </div>
                    )}
                  </div>
                </section>
              )
            }

            // 9. LATEST NEWS / FULL ARCHIVE BLOCK
            case 'latestNews': {
              const filterable = Boolean(block.enableFiltersAndPagination)
              const fixedCatSlug =
                typeof block.filterCategory === 'object' && block.filterCategory !== null
                  ? block.filterCategory.slug || undefined
                  : undefined
              const activeCategory = filterable ? searchParams.category || fixedCatSlug || '' : fixedCatSlug || ''
              const currentPage = filterable ? Math.max(1, Number(searchParams.page || 1) || 1) : 1

              const [postsRes, newsCategories] = await Promise.all([
                getPosts({
                  categorySlug: activeCategory || undefined,
                  page: currentPage,
                  limit: block.limit || (filterable ? 12 : 6),
                }),
                filterable ? getNewsCategories() : Promise.resolve([]),
              ])

              const posts = postsRes.docs
              if (!filterable && posts.length === 0) return null

              return (
                <section key={key} className="bg-white py-16 sm:py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                          {block.eyebrow && (
                            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7C4B]">
                              {block.eyebrow}
                            </div>
                          )}
                          {block.heading && (
                            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                              {block.heading}
                            </h2>
                          )}
                          {block.subheading && (
                            <p className="mt-2 text-sm text-[#524B57]">{block.subheading}</p>
                          )}
                        </div>
                        {!filterable && (
                          <Link
                            href="/news"
                            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#A20019] hover:underline"
                          >
                            <span>All Field Stories</span>
                            <AppIcon name="arrow-right" size={15} />
                          </Link>
                        )}
                      </Reveal>
                    )}

                    {filterable && (
                      <div className="mb-10 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
                        <Link
                          href="/news"
                          className={cn(
                            'rounded-full px-4 py-2 text-xs font-bold transition',
                            !activeCategory
                              ? 'bg-[#18141A] text-white'
                              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                          )}
                        >
                          All Stories ({postsRes.totalDocs})
                        </Link>
                        {newsCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/news?category=${encodeURIComponent(cat.slug || '')}`}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                              activeCategory === cat.slug
                                ? 'bg-[#A20019] text-white'
                                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                            )}
                          >
                            {cat.icon && <AppIcon name={cat.icon} size={13} />}
                            <span>{cat.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {posts.length === 0 ? (
                      <div className="rounded-3xl border border-neutral-200 bg-[#FAF8F5] p-12 text-center text-sm text-neutral-500">
                        No stories found in this category yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post, pIdx) => {
                          const hero = getMediaUrl(post.heroImage)
                          const cats = Array.isArray(post.categories)
                            ? post.categories.filter(
                                (c): c is Category => typeof c === 'object' && c !== null,
                              )
                            : []
                          return (
                            <Reveal key={post.id} delay={(pIdx % 3) * 0.06}>
                              <Link
                                href={`/news/${post.slug}`}
                                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                              >
                                <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
                                  {hero ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={hero.url}
                                      alt={hero.alt}
                                      loading="lazy"
                                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-[#FDF2F4] text-[#A20019]">
                                      <AppIcon name="megaphone" size={40} />
                                    </div>
                                  )}
                                </div>
                                <div className="flex flex-1 flex-col p-6">
                                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0E7C4B]">
                                    <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                                    {cats.slice(0, 2).map((c) => (
                                      <span
                                        key={c.id}
                                        className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-bold text-[#A20019]"
                                      >
                                        {c.title}
                                      </span>
                                    ))}
                                  </div>
                                  <h3 className="mt-2.5 line-clamp-2 font-display text-lg font-extrabold text-[#18141A] group-hover:text-[#A20019]">
                                    {post.title}
                                  </h3>
                                  {post.excerpt && (
                                    <p className="mt-2 line-clamp-3 text-sm text-[#524B57]">
                                      {post.excerpt}
                                    </p>
                                  )}
                                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-[#A20019]">
                                    Read Story &amp; View Photos →
                                  </span>
                                </div>
                              </Link>
                            </Reveal>
                          )
                        })}
                      </div>
                    )}

                    {filterable && postsRes.totalPages > 1 && (
                      <div className="mt-12 flex items-center justify-center gap-2">
                        {postsRes.hasPrevPage && (
                          <Link
                            href={`/news?${new URLSearchParams({
                              ...(activeCategory ? { category: activeCategory } : {}),
                              page: String(currentPage - 1),
                            }).toString()}`}
                            className="rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold text-[#18141A] hover:border-[#A20019]"
                          >
                            ← Previous
                          </Link>
                        )}
                        <span className="px-4 text-xs font-semibold text-neutral-500">
                          Page {postsRes.page} of {postsRes.totalPages}
                        </span>
                        {postsRes.hasNextPage && (
                          <Link
                            href={`/news?${new URLSearchParams({
                              ...(activeCategory ? { category: activeCategory } : {}),
                              page: String(currentPage + 1),
                            }).toString()}`}
                            className="rounded-full bg-[#A20019] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7A0013]"
                          >
                            Next Page →
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </section>
              )
            }

            // 10. TEAM GRID BLOCK (Supports Grouped Directory OR Single Group Showcase)
            case 'teamGrid': {
              const members = await getTeamMembers({
                group: block.groupByRole ? 'all' : block.filterGroup || 'all',
                limit: block.limit || (block.groupByRole ? 60 : 12),
              })
              if (members.length === 0) return null

              const renderMemberCards = (list: typeof members) => (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {list.map((m, mIdx) => {
                    const photo = getMediaUrl(m.photo)
                    return (
                      <Reveal key={m.id} delay={(mIdx % 4) * 0.05}>
                        <Link
                          href={`/team/${m.slug}`}
                          className="group flex h-full flex-col overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#A20019]/30 hover:shadow-xl"
                        >
                          <div className="mx-auto h-28 w-28 overflow-hidden rounded-full ring-4 ring-[#FDF2F4]">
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
                                <AppIcon name="users" size={34} />
                              </div>
                            )}
                          </div>
                          <h3 className="mt-4 font-display text-base font-extrabold text-[#18141A] group-hover:text-[#A20019]">
                            {m.name}
                          </h3>
                          <p className="mt-1 text-xs font-semibold text-[#0E7C4B]">{m.position}</p>
                          {m.location && (
                            <p className="mt-1 text-[11px] text-neutral-500">{m.location}</p>
                          )}
                        </Link>
                      </Reveal>
                    )
                  })}
                </div>
              )

              return (
                <section key={key} className="bg-[#FAF8F5] py-16 sm:py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                            {block.heading}
                          </h2>
                        )}
                        {block.subheading && (
                          <p className="mt-2.5 text-sm text-[#524B57]">{block.subheading}</p>
                        )}
                      </Reveal>
                    )}

                    {block.groupByRole ? (
                      <div className="space-y-14">
                        {TEAM_ROLE_GROUPS.map((grp) => {
                          const groupMembers = members.filter((m) => (m.group || 'coordinators') === grp.key)
                          if (groupMembers.length === 0) return null
                          return (
                            <div key={grp.key}>
                              <h3 className="mb-7 font-display text-2xl font-extrabold text-[#18141A]">
                                {grp.title}
                              </h3>
                              {renderMemberCards(groupMembers)}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      renderMemberCards(members)
                    )}
                  </div>
                </section>
              )
            }

            // 11. PARTNERS STRIP
            case 'partnersStrip': {
              const partners = await getPartners()
              if (partners.length === 0) return null

              return (
                <section key={key} id="partners" className="bg-white py-16">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal className="text-center">
                      {block.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7C4B]">
                          {block.eyebrow}
                        </div>
                      )}
                      {block.heading && (
                        <h2 className="mt-2 font-display text-2xl font-extrabold text-[#18141A] sm:text-3xl">
                          {block.heading}
                        </h2>
                      )}
                    </Reveal>
                    <div className="mt-10 grid grid-cols-2 items-center gap-6 sm:grid-cols-4">
                      {partners.map((pt) => {
                        const logo = getMediaUrl(pt.logo)
                        const card = (
                          <div className="flex h-28 flex-col items-center justify-center rounded-2xl border border-neutral-100 bg-[#FAF8F5] p-4 transition hover:border-[#A20019]/30 hover:bg-white hover:shadow-md">
                            {logo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={logo.url}
                                alt={pt.name}
                                loading="lazy"
                                className="max-h-16 max-w-full object-contain"
                              />
                            ) : (
                              <span className="font-display text-sm font-bold text-[#18141A]">
                                {pt.name}
                              </span>
                            )}
                          </div>
                        )
                        return pt.website ? (
                          <a key={pt.id} href={pt.website} target="_blank" rel="noopener noreferrer">
                            {card}
                          </a>
                        ) : (
                          <div key={pt.id}>{card}</div>
                        )
                      })}
                    </div>
                  </div>
                </section>
              )
            }

            // 12. TESTIMONIALS
            case 'testimonials': {
              const [standalone, team] = await Promise.all([
                getTestimonials(),
                block.includeTeamTestimonials !== false ? getTeamMembers() : Promise.resolve([]),
              ])

              const quotes = [
                ...standalone.map((t) => ({
                  id: `t-${t.id}`,
                  quote: t.quote,
                  author: t.authorName,
                  role: t.authorRole || '',
                  avatar: getMediaUrl(t.avatar),
                })),
                ...team
                  .filter((m) => m.featureAsTestimonial && m.testimonial)
                  .map((m) => ({
                    id: `tm-${m.id}`,
                    quote: m.testimonial || '',
                    author: m.name,
                    role: m.position,
                    avatar: getMediaUrl(m.photo),
                  })),
              ].slice(0, 12)

              if (quotes.length === 0) return null

              return (
                <AnimatedShapeBackdrop key={key} theme="warm-mesh" className="py-20">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal className="mx-auto max-w-2xl text-center">
                      {block.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                          {block.eyebrow}
                        </div>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A] sm:text-4xl">
                        {block.heading}
                      </h2>
                    </Reveal>

                    <TestimonialsSlider items={quotes} />
                  </div>
                </AnimatedShapeBackdrop>
              )
            }

            // 13. REPORTS & NEWSLETTERS ARCHIVE (Supports Interactive Type Filter & Legacy ?highlight= Slug)
            case 'reportsArchive': {
              const showFilter = block.showFilterBar !== false
              const activeType = showFilter ? searchParams.type || block.filterType || 'all' : block.filterType || 'all'
              const highlightSlug = searchParams.highlight || ''
              const reports = await getReports(activeType)

              return (
                <section key={key} className="bg-white py-14 sm:py-16">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mb-8 max-w-2xl">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A]">
                            {block.heading}
                          </h2>
                        )}
                        {block.subheading && (
                          <p className="mt-2 text-sm text-[#524B57]">{block.subheading}</p>
                        )}
                      </Reveal>
                    )}

                    {showFilter && (
                      <div className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
                        {REPORT_TYPE_TABS.map((t) => (
                          <Link
                            key={t.key}
                            href={t.key === 'all' ? '/reports' : `/reports?type=${t.key}`}
                            className={cn(
                              'rounded-full px-4 py-2 text-xs font-bold transition',
                              activeType === t.key
                                ? 'bg-[#A20019] text-white shadow'
                                : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
                            )}
                          >
                            {t.label}
                          </Link>
                        ))}
                      </div>
                    )}

                    {reports.length === 0 ? (
                      <div className="rounded-3xl border border-neutral-200 bg-[#FAF8F5] p-12 text-center text-sm text-neutral-500">
                        No reports found in this category yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {reports.map((rep) => {
                          const pdf =
                            typeof rep.pdfFile === 'object' && rep.pdfFile !== null
                              ? (rep.pdfFile as { url?: string | null; filesize?: number | null })
                              : null
                          const cover = getMediaUrl(rep.coverImage)
                          const isHighlighted = highlightSlug && rep.slug === highlightSlug
                          return (
                            <div
                              key={rep.id}
                              id={rep.slug || undefined}
                              className={cn(
                                'flex flex-col overflow-hidden rounded-3xl border bg-[#FAF8F5] transition hover:bg-white hover:shadow-xl',
                                isHighlighted
                                  ? 'border-[#A20019] bg-white ring-4 ring-[#A20019]/15'
                                  : 'border-neutral-200 hover:border-[#A20019]/35',
                              )}
                            >
                              {cover && (
                                <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={cover.url}
                                    alt={cover.alt}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              )}
                              <div className="flex flex-1 flex-col p-6">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="rounded-full bg-[#FDF2F4] px-3 py-1 text-[11px] font-bold uppercase text-[#A20019]">
                                    {rep.documentType.replace('-', ' ')}
                                  </span>
                                  <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#0E7C4B]">
                                    {rep.language === 'fr' ? 'Français (FR)' : 'English (EN)'}
                                  </span>
                                </div>
                                <h3 className="mt-4 font-display text-lg font-extrabold text-[#18141A]">
                                  {rep.title}
                                </h3>
                                {rep.periodLabel && (
                                  <div className="mt-1 text-xs font-semibold text-neutral-500">
                                    {rep.periodLabel}
                                  </div>
                                )}
                                {rep.summary && (
                                  <p className="mt-2.5 text-sm leading-relaxed text-[#524B57]">
                                    {rep.summary}
                                  </p>
                                )}
                                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                                  <span className="text-xs text-neutral-400">
                                    {rep.publishedDate ? formatDate(rep.publishedDate) : ''}
                                  </span>
                                  {pdf?.url && (
                                    <a
                                      href={pdf.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 rounded-xl bg-[#A20019] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#7A0013]"
                                    >
                                      <AppIcon name="download" size={15} />
                                      <span>
                                        {rep.language === 'fr' ? 'Télécharger PDF' : 'Download PDF'}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </section>
              )
            }

            // 14. FAQ ACCORDION
            case 'faqAccordion': {
              return (
                <section key={key} className="bg-[#FAF8F5] py-20">
                  <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <Reveal className="mb-10 text-center">
                      {block.eyebrow && (
                        <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                          {block.eyebrow}
                        </div>
                      )}
                      <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A]">
                        {block.heading}
                      </h2>
                    </Reveal>
                    <Accordion
                      items={(block.items || []).map((it, iIdx) => ({
                        id: it.id || String(iIdx),
                        title: it.question,
                        content: it.answer,
                      }))}
                    />
                  </div>
                </section>
              )
            }

            // 15. CALL TO ACTION BANNER
            case 'callToAction': {
              return (
                <section key={key} className="py-14">
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <AnimatedShapeBackdrop
                      theme={(block.theme as BackdropTheme) || 'merlot-aurora'}
                      className="rounded-[2rem] px-6 py-14 text-center shadow-2xl sm:px-12 sm:py-16"
                    >
                      <Reveal className="mx-auto max-w-2xl">
                        {block.eyebrow && (
                          <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                            {block.eyebrow}
                          </span>
                        )}
                        <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl">
                          {block.heading}
                        </h2>
                        {block.body && (
                          <p className="mt-3 text-base text-white/85">{block.body}</p>
                        )}
                        {block.buttons && block.buttons.length > 0 && (
                          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                            {block.buttons.map((b, bIdx) => (
                              <Link
                                key={b.id || bIdx}
                                href={b.link?.url || '/donate'}
                                target={b.link?.newTab ? '_blank' : undefined}
                                className={cn(
                                  'inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-extrabold transition',
                                  ctaButtonClass(b.link?.appearance, true),
                                )}
                              >
                                {b.icon && <AppIcon name={b.icon} size={16} />}
                                <span>{b.link?.label || 'Act Now'}</span>
                              </Link>
                            ))}
                          </div>
                        )}
                      </Reveal>
                    </AnimatedShapeBackdrop>
                  </div>
                </section>
              )
            }

            // 16. EMBEDDED DUAL-EMAIL FORM BLOCK
            case 'formBlock': {
              const formDoc =
                typeof block.form === 'object' && block.form !== null ? (block.form as Form) : null
              if (!formDoc) return null

              return (
                <section key={key} className="bg-[#FAF8F5] py-20">
                  <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    {(block.eyebrow || block.heading) && (
                      <Reveal className="mb-8 text-center">
                        {block.eyebrow && (
                          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#A20019]">
                            {block.eyebrow}
                          </div>
                        )}
                        {block.heading && (
                          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#18141A]">
                            {block.heading}
                          </h2>
                        )}
                        {block.intro && (
                          <p className="mt-2 text-sm text-[#524B57]">{block.intro}</p>
                        )}
                      </Reveal>
                    )}
                    <DynamicForm form={formDoc} />
                  </div>
                </section>
              )
            }

            // 17. VOLUNTEER APPLICATION WIZARD + HIGHLIGHTS SECTION
            case 'volunteerSection': {
              const highlights = block.highlights || []
              return (
                <section key={key} className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    {highlights.length > 0 && (
                      <div className="space-y-4 lg:col-span-4">
                        {highlights.map((h, hIdx) => (
                          <Reveal
                            key={h.id || hIdx}
                            delay={hIdx * 0.06}
                            className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs"
                          >
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019]">
                              <AppIcon name={h.icon || 'heart-handshake'} size={22} />
                            </div>
                            <h2 className="mt-4 font-display text-lg font-extrabold text-[#18141A]">
                              {h.title}
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#524B57]">
                              {h.description}
                            </p>
                          </Reveal>
                        ))}
                      </div>
                    )}

                    <div className={highlights.length > 0 ? 'lg:col-span-8' : 'mx-auto w-full max-w-3xl lg:col-span-12'}>
                      <VolunteerWizard />
                    </div>
                  </div>
                </section>
              )
            }

            // 18. CONTACT OFFICE DETAILS + DUAL-EMAIL FORM SECTION
            case 'contactSection': {
              const formDoc =
                typeof block.form === 'object' && block.form !== null
                  ? (block.form as Form)
                  : await getContactForm()

              const address = siteSettings?.address || 'Untarred Malingo Street, Molyko-Buea, Cameroon'
              const email = siteSettings?.email || 'info@joyouscharity.org'
              const phone = siteSettings?.primaryPhone || '+(237) 674 928 982'
              const secondaryPhone = siteSettings?.secondaryPhone || '+(237) 652 001 944'
              const whatsapp = (siteSettings?.whatsappNumber || '237674928982').replace(/\D/g, '')
              const mapsUrl = siteSettings?.googleMapsUrl || 'https://maps.google.com/?q=4.154889,9.286583'

              return (
                <section key={key} className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="space-y-5 lg:col-span-5">
                      <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-xs">
                        <h2 className="font-display text-xl font-extrabold text-[#18141A]">
                          {block.officeHeading || 'Buea Headquarters'}
                        </h2>
                        {block.officeIntro && (
                          <p className="mt-2 text-sm text-[#524B57]">{block.officeIntro}</p>
                        )}
                        <div className="mt-5 space-y-4 text-sm text-[#524B57]">
                          <div className="flex items-start gap-3">
                            <AppIcon name="map-pin" size={18} className="mt-0.5 shrink-0 text-[#A20019]" />
                            <span>{address}</span>
                          </div>
                          <a
                            href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                            className="flex items-center gap-3 hover:text-[#A20019]"
                          >
                            <AppIcon name="phone" size={18} className="shrink-0 text-[#0E7C4B]" />
                            <span>
                              {phone}
                              {secondaryPhone ? ` · ${secondaryPhone}` : ''}
                            </span>
                          </a>
                          <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-[#A20019]">
                            <AppIcon name="mail" size={18} className="shrink-0 text-[#D99B26]" />
                            <span>{email}</span>
                          </a>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                          <a
                            href={`https://wa.me/${whatsapp}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E7C4B] px-4 py-3 text-xs font-bold text-white hover:bg-[#0a5e39]"
                          >
                            <AppIcon name="social-whatsapp" size={16} />
                            <span>{block.whatsappLabel || 'WhatsApp Us'}</span>
                          </a>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-[#FAF8F5] px-4 py-3 text-xs font-bold text-[#18141A] hover:border-[#A20019]"
                          >
                            <AppIcon name="external-link" size={15} />
                            <span>{block.mapsLabel || 'Open in Maps'}</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      {formDoc ? <DynamicForm form={formDoc} /> : <FallbackContactForm />}
                    </div>
                  </div>
                </section>
              )
            }

            default:
              return null
          }
        }),
      )}
    </div>
  )
}

export default RenderBlocks
