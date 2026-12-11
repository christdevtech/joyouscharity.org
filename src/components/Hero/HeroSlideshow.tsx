'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { AppIcon } from '@/components/Icons/AppIcon'
import { AnimatedShapeBackdrop, type BackdropTheme } from '@/components/motion/AnimatedShapeBackdrop'
import { cn } from '@/lib/utils'

export interface HeroSlideCta {
  id?: string | null
  icon?: string | null
  label: string
  url: string
  appearance?: string | null
  newTab?: boolean | null
}

export interface HeroSlideItem {
  id: string
  tabLabel?: string | null
  eyebrow?: string | null
  headline: string
  subheadline?: string | null
  backgroundTheme: BackdropTheme
  heroImage?: { url: string; alt: string } | null
  secondaryImage?: { url: string; alt: string } | null
  ctas: HeroSlideCta[]
}

export interface HeroHighlightStat {
  id?: string | null
  value: string
  label: string
}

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

/**
 * Reusable CMS-Editable Mission Hero Slideshow.
 * Supports single-slide fallback or multi-slide animated carousel with pause-on-hover,
 * autoplay progress indicator, keyboard & swipe navigation, and reduced-motion support.
 */
export const HeroSlideshow: React.FC<{
  slides: HeroSlideItem[]
  autoplaySeconds?: number
  highlightStats?: HeroHighlightStat[]
}> = ({ slides, autoplaySeconds = 6, highlightStats }) => {
  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [hoverPaused, setHoverPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const total = slides.length
  const safeIndex = total > 0 ? activeIndex % total : 0
  const current = slides[safeIndex]

  const goNext = useCallback(() => {
    if (total <= 1) return
    setActiveIndex((prev) => (prev + 1) % total)
  }, [total])

  const goPrev = useCallback(() => {
    if (total <= 1) return
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const shouldAutoplay = total > 1 && autoplaySeconds > 0 && !isPaused && !hoverPaused && !prefersReducedMotion

  useEffect(() => {
    if (!shouldAutoplay) return
    const timer = setInterval(goNext, autoplaySeconds * 1000)
    return () => clearInterval(timer)
  }, [shouldAutoplay, autoplaySeconds, goNext])

  if (!current) return null

  const theme = current.backgroundTheme || 'merlot-aurora'
  const isDark = theme !== 'warm-mesh'

  return (
    <div
      role="region"
      aria-roledescription={total > 1 ? 'carousel' : undefined}
      aria-label="Featured Joyous Charity Highlights"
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
        if (delta < -45) goNext()
        else if (delta > 45) goPrev()
        touchStartX.current = null
      }}
      className="relative"
    >
      <AnimatedShapeBackdrop theme={theme} className="py-14 transition-colors duration-700 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id + '-' + safeIndex}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
            >
              {/* Left Editorial Copy & Actions */}
              <div className="lg:col-span-7">
                {current.eyebrow && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em]',
                      isDark
                        ? 'border border-white/20 bg-white/10 text-[#FDE68A] backdrop-blur-md'
                        : 'bg-[#FDF2F4] text-[#A20019]',
                    )}
                  >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#4ADE80]" />
                    {current.eyebrow}
                  </span>
                )}

                <h1 className="mt-5 font-display text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                  {current.headline}
                </h1>

                {current.subheadline && (
                  <p
                    className={cn(
                      'mt-5 max-w-2xl text-base leading-relaxed sm:text-lg',
                      isDark ? 'text-white/85' : 'text-[#524B57]',
                    )}
                  >
                    {current.subheadline}
                  </p>
                )}

                {current.ctas.length > 0 && (
                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    {current.ctas.map((cta, cIdx) => (
                      <Link
                        key={cta.id || cIdx}
                        href={cta.url || '/donate'}
                        target={cta.newTab ? '_blank' : undefined}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-extrabold transition',
                          ctaButtonClass(cta.appearance, isDark),
                        )}
                      >
                        {cta.icon && <AppIcon name={cta.icon} size={17} />}
                        <span>{cta.label}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Visual Photo Collage */}
              {current.heroImage && (
                <div className="relative lg:col-span-5">
                  <div className="relative">
                    <div
                      className={cn(
                        'overflow-hidden rounded-3xl p-2 shadow-2xl backdrop-blur-md',
                        isDark
                          ? 'border border-white/20 bg-white/10'
                          : 'border border-neutral-200 bg-white',
                      )}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={current.heroImage.url}
                          alt={current.heroImage.alt}
                          fetchPriority={safeIndex === 0 ? 'high' : 'auto'}
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    {current.secondaryImage && (
                      <div className="hidden overflow-hidden rounded-2xl border-4 border-white shadow-2xl sm:block sm:absolute sm:-bottom-7 sm:-left-7 sm:h-40 sm:w-40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={current.secondaryImage.url}
                          alt={current.secondaryImage.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Interactive Slideshow Controls & Progress Tabs */}
          {total > 1 && (
            <div
              className={cn(
                'mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between',
                isDark ? 'border-white/15' : 'border-neutral-200',
              )}
            >
              {/* Slide Selector Tabs with Live Autoplay Progress Bar */}
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Choose slide">
                {slides.map((slide, idx) => {
                  const active = idx === safeIndex
                  const label = slide.tabLabel || `Slide ${idx + 1}`
                  return (
                    <button
                      key={slide.id + '-tab-' + idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'relative overflow-hidden rounded-full px-4 py-2 text-xs font-bold transition',
                        active
                          ? isDark
                            ? 'bg-white text-[#A20019] shadow-md'
                            : 'bg-[#A20019] text-white shadow-md'
                          : isDark
                            ? 'border border-white/20 bg-white/10 text-white/85 hover:bg-white/20'
                            : 'border border-neutral-300 bg-white text-[#18141A] hover:border-[#A20019]',
                      )}
                    >
                      <span className="relative z-10 flex items-center gap-1.5">
                        <span className="opacity-65">{String(idx + 1).padStart(2, '0')}</span>
                        <span>{label}</span>
                      </span>
                      {active && shouldAutoplay && (
                        <motion.span
                          key={`prog-${safeIndex}-${autoplaySeconds}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: autoplaySeconds, ease: 'linear' }}
                          style={{ transformOrigin: 'left' }}
                          className={cn(
                            'pointer-events-none absolute right-0 bottom-0 left-0 h-1',
                            isDark ? 'bg-[#A20019]/35' : 'bg-[#FDE68A]/70',
                          )}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Prev / Pause-Play / Next Controls */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-full border transition',
                    isDark
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white hover:text-[#A20019]'
                      : 'border-neutral-300 bg-white text-[#18141A] hover:border-[#A20019] hover:text-[#A20019]',
                  )}
                >
                  <ChevronLeft size={18} />
                </button>
                {autoplaySeconds > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    title={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-full border transition',
                      isDark
                        ? 'border-white/25 bg-white/10 text-white hover:bg-white hover:text-[#A20019]'
                        : 'border-neutral-300 bg-white text-[#18141A] hover:border-[#A20019] hover:text-[#A20019]',
                    )}
                  >
                    {isPaused ? <Play size={15} className="ml-0.5" /> : <Pause size={15} />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-full border transition',
                    isDark
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white hover:text-[#A20019]'
                      : 'border-neutral-300 bg-white text-[#18141A] hover:border-[#A20019] hover:text-[#A20019]',
                  )}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Anchored Trust Strip */}
          {highlightStats && highlightStats.length > 0 && (
            <div
              className={cn(
                'mt-8 grid grid-cols-2 gap-4 border-t pt-6 sm:grid-cols-4',
                isDark ? 'border-white/15' : 'border-neutral-200',
              )}
            >
              {highlightStats.map((st, sIdx) => (
                <div key={st.id || sIdx}>
                  <div
                    className={cn(
                      'font-display text-2xl font-extrabold',
                      isDark ? 'text-[#FDE68A]' : 'text-[#A20019]',
                    )}
                  >
                    {st.value}
                  </div>
                  <div
                    className={cn(
                      'mt-0.5 text-xs font-medium',
                      isDark ? 'text-white/75' : 'text-[#524B57]',
                    )}
                  >
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AnimatedShapeBackdrop>
    </div>
  )
}

export default HeroSlideshow
