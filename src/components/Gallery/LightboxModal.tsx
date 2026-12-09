'use client'

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface GalleryMediaItem {
  id: string
  url: string
  alt: string
  caption?: string
  isVideo?: boolean
}

interface LightboxModalProps {
  items: GalleryMediaItem[]
  activeIndex: number | null
  onClose: () => void
  onChangeIndex: (nextIndex: number) => void
}

const ZOOM_STEPS = [1, 1.5, 2, 2.75, 3.5]

/**
 * Interactive Full-Screen Zoom Lightbox Gallery.
 * Supports:
 * - Multi-step zoom (1x -> 3.5x) via toolbar buttons, double-click, or mouse wheel
 * - Pointer drag-to-pan when zoomed in
 * - Keyboard shortcuts (ArrowLeft, ArrowRight, Escape, +, -, 0)
 * - Touch swipe navigation on mobile (when at 1x zoom)
 * - Scrollable thumbnail filmstrip, captions, fullscreen toggle, and MP4 video playback
 */
export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 })
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const resetTransform = useCallback(() => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  const selectIndex = useCallback(
    (nextIndex: number) => {
      resetTransform()
      onChangeIndex(nextIndex)
    },
    [onChangeIndex, resetTransform],
  )

  const hasOpen = activeIndex !== null && items[activeIndex] !== undefined
  const current = hasOpen ? items[activeIndex] : null

  const goPrev = useCallback(() => {
    if (activeIndex === null || items.length <= 1) return
    selectIndex((activeIndex - 1 + items.length) % items.length)
  }, [activeIndex, items.length, selectIndex])

  const goNext = useCallback(() => {
    if (activeIndex === null || items.length <= 1) return
    selectIndex((activeIndex + 1) % items.length)
  }, [activeIndex, items.length, selectIndex])

  const zoomIn = useCallback(() => {
    setZoom((z) => {
      const next = ZOOM_STEPS.find((s) => s > z + 0.05) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]
      return next
    })
  }, [])

  const zoomOut = useCallback(() => {
    setZoom((z) => {
      const reversed = [...ZOOM_STEPS].reverse()
      const next = reversed.find((s) => s < z - 0.05) ?? 1
      if (next <= 1) setOffset({ x: 0, y: 0 })
      return next
    })
  }, [])

  const toggleDoubleZoom = useCallback(() => {
    setZoom((z) => {
      if (z > 1.1) {
        setOffset({ x: 0, y: 0 })
        return 1
      }
      return 2
    })
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen()
        setIsFullscreen(true)
      } else if (document.fullscreenElement) {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch {
      // Fullscreen unsupported
    }
  }, [])

  // Lock body scroll & bind keyboard shortcuts while open
  useEffect(() => {
    if (!hasOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === '+' || e.key === '=') zoomIn()
      else if (e.key === '-' || e.key === '_') zoomOut()
      else if (e.key === '0') resetTransform()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [hasOpen, onClose, goPrev, goNext, zoomIn, zoomOut, resetTransform])

  const handleWheel = (e: React.WheelEvent) => {
    if (current?.isVideo) return
    if (Math.abs(e.deltaY) < 4) return
    if (e.deltaY < 0) zoomIn()
    else zoomOut()
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1 || current?.isVideo) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || zoom <= 1) return
    const dx = e.clientX - dragStart.current.x
    const dy = e.clientY - dragStart.current.y
    const bound = 260 * zoom
    setOffset({
      x: Math.max(-bound, Math.min(bound, dragStart.current.ox + dx)),
      y: Math.max(-bound, Math.min(bound, dragStart.current.oy + dy)),
    })
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom > 1 || e.touches.length !== 1) return
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || zoom > 1 || e.changedTouches.length === 0) return
    const dx = e.changedTouches[0].clientX - touchStart.current.x
    const dy = e.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  if (!isClient) return null

  return createPortal(
    <AnimatePresence>
      {hasOpen && current && activeIndex !== null && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery lightbox"
          className="fixed inset-0 z-[100] flex flex-col bg-[#0e0a10]/96 text-white backdrop-blur-xl select-none"
        >
          {/* Top Control Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wider">
                {activeIndex + 1} / {items.length}
              </span>
              {!current.isVideo && (
                <span className="hidden text-xs text-white/60 sm:inline">
                  {Math.round(zoom * 100)}% · Double-click or scroll to zoom
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {!current.isVideo && (
                <>
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={zoom <= 1}
                    aria-label="Zoom out"
                    title="Zoom out (-)"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-35"
                  >
                    <ZoomOut size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                    aria-label="Zoom in"
                    title="Zoom in (+)"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-35"
                  >
                    <ZoomIn size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={resetTransform}
                    disabled={zoom === 1 && offset.x === 0 && offset.y === 0}
                    aria-label="Reset zoom"
                    title="Reset zoom (0)"
                    className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-35"
                  >
                    <RotateCcw size={17} />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                title="Toggle fullscreen"
                className="hidden rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white sm:inline-flex"
              >
                {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close gallery"
                title="Close (Esc)"
                className="ml-1 rounded-lg bg-white/10 p-2 text-white transition hover:bg-[#A20019]"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          {/* Main Stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-16"
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            {/* Prev Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:scale-105 hover:bg-[#A20019] sm:left-5 sm:h-12 sm:w-12"
              >
                <ChevronLeft size={24} />
              </button>
            )}

            {/* Media Viewport */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="flex max-h-full max-w-full items-center justify-center"
              >
                {current.isVideo ? (
                  <video
                    src={current.url}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[72vh] max-w-[90vw] rounded-xl shadow-2xl"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.url}
                    alt={current.alt}
                    draggable={false}
                    onDoubleClick={toggleDoubleZoom}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{
                      transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                      transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className={cn(
                      'max-h-[72vh] max-w-[88vw] rounded-xl object-contain shadow-2xl',
                      zoom > 1
                        ? isDragging
                          ? 'cursor-grabbing'
                          : 'cursor-grab'
                        : 'cursor-zoom-in',
                    )}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Next Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:scale-105 hover:bg-[#A20019] sm:right-5 sm:h-12 sm:w-12"
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>

          {/* Caption + Thumbnail Filmstrip */}
          <div className="border-t border-white/10 bg-black/40 px-4 py-3 backdrop-blur-md sm:px-6">
            {(current.caption || current.alt) && (
              <p className="mx-auto mb-2.5 max-w-3xl text-center text-sm text-white/90">
                {current.caption || current.alt}
              </p>
            )}

            {items.length > 1 && (
              <div className="mx-auto flex max-w-4xl items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                {items.map((item, idx) => {
                  const active = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      aria-label={`View item ${idx + 1}: ${item.alt}`}
                      className={cn(
                        'relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition',
                        active
                          ? 'border-[#F0B940] opacity-100 scale-105'
                          : 'border-transparent opacity-55 hover:opacity-90',
                      )}
                    >
                      {item.isVideo ? (
                        <div className="flex h-full w-full items-center justify-center bg-[#A20019]/70 text-[10px] font-bold">
                          VIDEO
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.url}
                          alt={item.alt}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export default LightboxModal
