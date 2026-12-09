import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { ClusterGallery } from '@/components/Gallery/ClusterGallery'
import type { GalleryMediaItem } from '@/components/Gallery/LightboxModal'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getGalleryMedia } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Photo & Video Gallery',
  description:
    'Browse Joyous Charity Organization field photography and outreach videos across Cameroon with full zoom lightbox viewing.',
  path: '/gallery',
})

const CATEGORIES = [
  { key: 'all', label: 'All Moments', icon: 'camera' },
  { key: 'education', label: 'Education', icon: 'graduation-cap' },
  { key: 'orphanages', label: 'Orphanages', icon: 'baby' },
  { key: 'health', label: 'Free Pads & Health', icon: 'sanitary-dignity' },
  { key: 'agriculture', label: 'Agriculture', icon: 'sprout' },
  { key: 'empowerment', label: 'Women & Youth', icon: 'sewing-empowerment' },
  { key: 'disability', label: 'Disability Inclusion', icon: 'accessibility' },
  { key: 'events', label: 'Events', icon: 'sparkles' },
]

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const active = params.category || 'all'
  const mediaDocs = await getGalleryMedia(active)

  const items: GalleryMediaItem[] = mediaDocs
    .filter((m) => Boolean(m.url))
    .map((m) => ({
      id: String(m.id),
      url: m.url!,
      alt: m.alt || 'Joyous Charity Field Moment',
      caption: m.caption || m.alt || undefined,
      isVideo: Boolean(m.mimeType?.startsWith('video/')),
    }))

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="camera" size={14} />
              Visual Impact Archive
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              Photo &amp; Video Gallery
            </h1>
            <p className="mt-4 text-base text-white/85">
              Tap any photo or video to open our full-screen Lightbox with smooth zoom, drag-to-pan,
              and keyboard or swipe navigation.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              href={c.key === 'all' ? '/gallery' : `/gallery?category=${c.key}`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition',
                active === c.key
                  ? 'bg-[#A20019] text-white shadow'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019]',
              )}
            >
              <AppIcon name={c.icon} size={13} />
              <span>{c.label}</span>
            </Link>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center text-sm text-neutral-500">
            No media items uploaded in this category yet.
          </div>
        ) : (
          <ClusterGallery items={items} layout="grid-3" />
        )}
      </section>
    </div>
  )
}
