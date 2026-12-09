'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { cn } from '@/lib/utils'

interface RevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  distance?: number
}

/** Choreographed viewport scroll-reveal transition (keeps SSR HTML readable) */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  direction = 'up',
  distance = 26,
}) => {
  const initialOffset =
    direction === 'up'
      ? { y: distance, x: 0 }
      : direction === 'down'
        ? { y: -distance, x: 0 }
        : direction === 'left'
          ? { x: distance, y: 0 }
          : direction === 'right'
            ? { x: -distance, y: 0 }
            : { x: 0, y: 0 }

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Smooth count-up impact metric triggered when scrolled into view */
export const AnimatedCounter: React.FC<{
  value: number
  prefix?: string | null
  suffix?: string | null
  className?: string
}> = ({ value, prefix, suffix, className }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (!inView) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      return
    }

    const duration = 1250
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * value))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value])

  return (
    <span ref={ref} className={className}>
      {prefix || ''}
      {display.toLocaleString('en-US')}
      {suffix || ''}
    </span>
  )
}

/** Animated fundraising progress bar for Active Fundraising Campaigns */
export const AnimatedProgressBar: React.FC<{
  raised: number
  target: number
  className?: string
  showPercentBadge?: boolean
}> = ({ raised, target, className, showPercentBadge = false }) => {
  const pct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0

  return (
    <div className={cn('w-full', className)}>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-neutral-200/80">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.max(pct, raised > 0 ? 4 : 0)}%` }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-[#A20019] via-[#c8102e] to-[#0E7C4B]"
        />
      </div>
      {showPercentBadge && (
        <div className="mt-1.5 flex items-center justify-between text-xs font-semibold text-neutral-600">
          <span className="text-[#0E7C4B]">{pct}% funded</span>
          <span>Goal: ${target.toLocaleString('en-US')}</span>
        </div>
      )}
    </div>
  )
}
