'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react'
import { AppIcon } from '@/components/Icons/AppIcon'
import { cn } from '@/lib/utils'

export interface TestimonialSlideItem {
  id: string
  quote: string
  author: string
  role?: string | null
  avatar?: { url: string; alt: string } | null
}

/**
 * Editorial Spotlight Testimonials Slider for Partners, Ambassadors & Volunteers.
 * Features smooth directional slide transitions, interactive portrait selector strip,
 * autoplay with pause-on-hover, keyboard arrows, mobile touch swipe, and reduced-motion support.
 */
export const TestimonialsSlider: React.FC<{
  items: TestimonialSlideItem[]
  autoplaySeconds?: number
}> = ({ items, autoplaySeconds = 7 }) => {
  const prefersReducedMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [isPaused, setIsPaused] = useState(false)
  const [hoverPaused, setHoverPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const total = items.length
  const safeIndex = total > 0 ? index % total : 0
  const current = items[safeIndex]

  const goTo = useCallback(
    (nextIdx: number) => {
      if (total <= 1) return
      const normalized = ((nextIdx % total) + total) % total
      setDirection(normalized >= safeIndex ? 1 : -1)
      setIndex(normalized)
    },
    [safeIndex, total],
  )

  const goNext = useCallback(() => {
    if (total <= 1) return
    setDirection(1)
    setIndex((prev) => (prev + 1) % total)
  }, [total])

  const goPrev = useCallback(() => {
    if (total <= 1) return
    setDirection(-1)
    setIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const shouldAutoplay =
    total > 1 && autoplaySeconds > 0 && !isPaused && !hoverPaused && !prefersReducedMotion

  useEffect(() => {
    if (!shouldAutoplay) return
    const timer = setInterval(goNext, autoplaySeconds * 1000)
    return () => clearInterval(timer)
  }, [shouldAutoplay, autoplaySeconds, goNext])

  if (!current) return null

  const prevItem = total > 1 ? items[(safeIndex - 1 + total) % total] : null
  const nextItem = total > 1 ? items[(safeIndex + 1) % total] : null

  return (
    <div
      role="region"
      aria-roledescription={total > 1 ? 'carousel' : undefined}
      aria-label="Partner and Volunteer Testimonials"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={() => setHoverPaused(false)}
      onKeyDown={(e) => {
        if (total <= 1) return
        if (e.key === 'ArrowRight') goNext()
        if (e.key === 'ArrowLeft') goPrev()
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || total <= 1) return
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
        const delta = endX - touchStartX.current
        if (delta < -40) goNext()
        else if (delta > 40) goPrev()
        touchStartX.current = null
      }}
      className="relative mt-12"
    >
      {/* 3-Column Editorial Stage: Peeking Prev | Spotlight Active | Peeking Next */}
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Subtle Peeking Previous Quote (Desktop) */}
        {prevItem && total >= 3 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label={`View testimonial by ${prevItem.author}`}
            className="hidden h-full flex-col justify-between rounded-3xl border border-neutral-200/70 bg-white/55 p-6 text-left opacity-65 shadow-sm backdrop-blur-sm transition duration-300 hover:bg-white/85 hover:opacity-95 lg:col-span-3 lg:flex"
          >
            <Quote size={24} className="text-[#A20019]/30" />
            <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-[#524B57] italic">
              &ldquo;{prevItem.quote}&rdquo;
            </p>
            <div className="mt-5 flex items-center gap-2.5 border-t border-neutral-200/60 pt-3">
              {prevItem.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={prevItem.avatar.url}
                  alt={prevItem.author}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDF2F4] text-[#A20019]">
                  <AppIcon name="message-circle" size={15} />
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate font-display text-xs font-bold text-[#18141A]">
                  {prevItem.author}
                </div>
                {prevItem.role && (
                  <div className="truncate text-[11px] text-[#0E7C4B]">{prevItem.role}</div>
                )}
              </div>
            </div>
          </button>
        )}

        {/* Active Spotlight Card */}
        <div
          className={cn(
            'relative overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl shadow-[#A20019]/[0.08]',
            total >= 3 ? 'lg:col-span-6' : 'mx-auto w-full max-w-3xl lg:col-span-12',
          )}
        >
          {/* Brand Gradient Accent Top Seam */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#A20019] via-[#D99B26] to-[#0E7C4B]" />

          {/* Subtle Decorative Quote Watermark */}
          <Quote
            size={110}
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-5 text-[#A20019]/[0.06]"
          />

          <div className="relative p-7 sm:p-10">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id + '-' + safeIndex}
                custom={direction}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: direction * 28 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: direction * -28 }
                }
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#FDF2F4] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#A20019]">
                  <Quote size={12} />
                  <span>
                    Voice {String(safeIndex + 1).padStart(2, '0')} of{' '}
                    {String(total).padStart(2, '0')}
                  </span>
                </div>

                <blockquote className="min-h-[112px] text-base leading-relaxed font-medium text-[#2A242E] sm:text-lg">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="mt-7 flex items-center gap-4 border-t border-neutral-100 pt-5">
                  {current.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={current.avatar.url}
                      alt={current.author}
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-14 shrink-0 rounded-full object-cover shadow-md ring-3 ring-[#A20019]/20"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FDF2F4] text-[#A20019] ring-3 ring-[#A20019]/15">
                      <AppIcon name="message-circle" size={24} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-display text-base font-extrabold text-[#18141A]">
                      {current.author}
                    </div>
                    {current.role && (
                      <div className="mt-0.5 text-xs font-semibold text-[#0E7C4B]">
                        {current.role}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Subtle Autoplay Progress Bar */}
            {shouldAutoplay && (
              <motion.div
                key={`t-bar-${safeIndex}-${autoplaySeconds}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: autoplaySeconds, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-1 bg-gradient-to-r from-[#A20019]/70 to-[#0E7C4B]/70"
              />
            )}
          </div>
        </div>

        {/* Subtle Peeking Next Quote (Desktop) */}
        {nextItem && total >= 3 && (
          <button
            type="button"
            onClick={goNext}
            aria-label={`View testimonial by ${nextItem.author}`}
            className="hidden h-full flex-col justify-between rounded-3xl border border-neutral-200/70 bg-white/55 p-6 text-left opacity-65 shadow-sm backdrop-blur-sm transition duration-300 hover:bg-white/85 hover:opacity-95 lg:col-span-3 lg:flex"
          >
            <Quote size={24} className="text-[#0E7C4B]/30" />
            <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-[#524B57] italic">
              &ldquo;{nextItem.quote}&rdquo;
            </p>
            <div className="mt-5 flex items-center gap-2.5 border-t border-neutral-200/60 pt-3">
              {nextItem.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={nextItem.avatar.url}
                  alt={nextItem.author}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-9 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#0E7C4B]">
                  <AppIcon name="message-circle" size={15} />
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate font-display text-xs font-bold text-[#18141A]">
                  {nextItem.author}
                </div>
                {nextItem.role && (
                  <div className="truncate text-[11px] text-[#0E7C4B]">{nextItem.role}</div>
                )}
              </div>
            </div>
          </button>
        )}
      </div>

      {/* Interactive Controls & Portrait Strip */}
      {total > 1 && (
        <div className="mx-auto mt-8 flex max-w-4xl flex-col items-center justify-between gap-5 sm:flex-row">
          {/* Interactive Portrait Avatars */}
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Choose testimonial"
          >
            {items.map((item, idx) => {
              const active = idx === safeIndex
              return (
                <button
                  key={item.id + '-dot'}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Read quote from ${item.author}`}
                  title={item.author}
                  onClick={() => goTo(idx)}
                  className={cn(
                    'relative overflow-hidden rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A20019]',
                    active
                      ? 'h-11 w-11 scale-110 ring-3 ring-[#A20019] ring-offset-2 ring-offset-[#FAF8F5]'
                      : 'h-9 w-9 opacity-60 ring-1 ring-neutral-300 hover:scale-105 hover:opacity-100',
                  )}
                >
                  {item.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.avatar.url}
                      alt={item.author}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#FDF2F4] text-xs font-bold text-[#A20019]">
                      {item.author.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Prev / Pause / Next Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#18141A] shadow-sm transition hover:border-[#A20019] hover:bg-[#A20019] hover:text-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume testimonials slider' : 'Pause testimonials slider'}
              title={isPaused ? 'Resume' : 'Pause'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#18141A] shadow-sm transition hover:border-[#A20019] hover:text-[#A20019]"
            >
              {isPaused ? <Play size={15} className="ml-0.5" /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#18141A] shadow-sm transition hover:border-[#A20019] hover:bg-[#A20019] hover:text-white"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TestimonialsSlider
