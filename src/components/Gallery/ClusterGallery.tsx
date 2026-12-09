'use client'

import React, { useState } from 'react'
import { Expand, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LightboxModal, type GalleryMediaItem } from './LightboxModal'

export interface ClusterGalleryProps {
  title?: string | null
  items: GalleryMediaItem[]
  layout?: 'mosaic' | 'grid-2' | 'grid-3' | 'masonry'
  /** Max tiles visible inline in mosaic mode before showing a "+N more" overlay */
  maxMosaicTiles?: number
  className?: string
}

/**
 * Reusable interactive Image Cluster Gallery with Zoom Lightbox.
 * Used across all 52+ blog posts with photo clusters, all 8 project galleries,
 * Page Builder gallery blocks, and the dedicated /gallery page.
 */
export const ClusterGallery: React.FC<ClusterGalleryProps> = ({
  title,
  items,
  layout = 'mosaic',
  maxMosaicTiles = 5,
  className,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (!items || items.length === 0) return null

  const showMosaic = layout === 'mosaic' && items.length >= 3
  const visibleItems = showMosaic ? items.slice(0, maxMosaicTiles) : items
  const overflowCount = showMosaic ? Math.max(0, items.length - maxMosaicTiles) : 0

  const renderTile = (
    item: GalleryMediaItem,
    idx: number,
    extraClass = '',
    isLastOverflow = false,
    fillSlot = true,
  ) => (
    <button
      key={item.id}
      type="button"
      onClick={() => setActiveIndex(idx)}
      className={cn(
        'group relative block w-full overflow-hidden rounded-2xl bg-neutral-900/10 p-0 text-left leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A20019]',
        extraClass,
      )}
    >
      {item.isVideo ? (
        <div
          className={cn(
            'flex items-center justify-center bg-[#18141A]',
            fillSlot ? 'absolute inset-0 h-full w-full' : 'relative min-h-[220px] w-full',
          )}
        >
          <video
            src={item.url}
            muted
            playsInline
            preload="metadata"
            className="!m-0 block h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105"
          />
          <span className="absolute inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#A20019] text-white shadow-xl transition group-hover:scale-110">
            <Play size={22} className="ml-0.5 fill-current" />
          </span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.url}
          alt={item.alt}
          loading="lazy"
          className={cn(
            '!m-0 block object-cover transition duration-500 ease-out group-hover:scale-105',
            fillSlot ? 'absolute inset-0 h-full w-full' : 'h-auto w-full',
          )}
        />
      )}

      {/* Hover Gradient & Expand Hint */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
      <span className="pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
        <Expand size={15} />
      </span>

      {item.caption && !isLastOverflow && (
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 truncate rounded-lg bg-black/55 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100">
          {item.caption}
        </div>
      )}

      {isLastOverflow && overflowCount > 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white backdrop-blur-[2px] transition group-hover:bg-black/50">
          <span className="font-display text-3xl font-extrabold">+{overflowCount}</span>
          <span className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-white/85">
            View All {items.length} Photos
          </span>
        </div>
      )}
    </button>
  )

  return (
    <div className={cn('not-prose my-8', className)}>
      {title && (
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h3 className="m-0 font-display text-lg font-bold text-[#18141A]">{title}</h3>
          <span className="rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-bold text-[#A20019]">
            {items.length} {items.length === 1 ? 'Photo' : 'Photos'} · Click to Zoom
          </span>
        </div>
      )}

      {items.length === 1 ? (
        <div className="aspect-[16/10] w-full">
          {renderTile(items[0], 0, 'h-full w-full', false, true)}
        </div>
      ) : showMosaic ? (
        <div
          className={cn(
            'grid gap-3 sm:h-[440px]',
            visibleItems.length === 3 && 'grid-cols-1 sm:grid-cols-3 sm:grid-rows-2',
            visibleItems.length === 4 && 'grid-cols-2 sm:grid-cols-4 sm:grid-rows-2',
            visibleItems.length >= 5 && 'grid-cols-2 sm:grid-cols-4 sm:grid-rows-2',
          )}
        >
          {visibleItems.map((item, idx) => {
            const isHero = idx === 0
            const isLastOverflow = idx === visibleItems.length - 1 && overflowCount > 0
            const spanClass =
              visibleItems.length === 3
                ? isHero
                  ? 'aspect-[4/3] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:h-full'
                  : 'aspect-[4/3] sm:aspect-auto sm:h-full'
                : visibleItems.length === 4
                  ? isHero
                    ? 'col-span-2 aspect-[16/10] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:h-full'
                    : idx === 1
                      ? 'col-span-2 aspect-[16/9] sm:col-span-2 sm:aspect-auto sm:h-full'
                      : 'aspect-square sm:aspect-auto sm:h-full'
                  : isHero
                    ? 'col-span-2 aspect-[16/10] sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:h-full'
                    : 'aspect-square sm:aspect-auto sm:h-full'

            return renderTile(item, idx, spanClass, isLastOverflow, true)
          })}
        </div>
      ) : layout === 'masonry' ? (
        <div className="columns-1 gap-3 space-y-3 sm:columns-2 lg:columns-3">
          {items.map((item, idx) => (
            <div key={item.id} className="break-inside-avoid">
              {renderTile(item, idx, 'w-full', false, false)}
            </div>
          ))}
        </div>
      ) : (
        <div
          className={cn(
            'grid gap-3',
            layout === 'grid-2' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
          )}
        >
          {items.map((item, idx) => renderTile(item, idx, 'aspect-[4/3] w-full', false, true))}
        </div>
      )}

      <LightboxModal
        items={items}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  )
}

export default ClusterGallery
