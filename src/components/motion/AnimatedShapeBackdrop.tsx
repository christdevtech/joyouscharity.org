import React from 'react'
import { cn } from '@/lib/utils'

export type BackdropTheme =
  | 'merlot-aurora'
  | 'emerald-waves'
  | 'warm-mesh'
  | 'geometric-rings'

interface AnimatedShapeBackdropProps {
  theme?: BackdropTheme
  className?: string
  children: React.ReactNode
}

/**
 * Reusable boundary-pushing animated geometric & organic shape backdrop.
 * GPU-composited (`transform` only) and automatically honors `prefers-reduced-motion`.
 */
export const AnimatedShapeBackdrop: React.FC<AnimatedShapeBackdropProps> = ({
  theme = 'merlot-aurora',
  className,
  children,
}) => {
  const surfaceStyles: Record<BackdropTheme, string> = {
    'merlot-aurora':
      'bg-gradient-to-br from-[#52000d] via-[#890016] to-[#23060c] text-white',
    'emerald-waves':
      'bg-gradient-to-br from-[#064128] via-[#0e7c4b] to-[#083024] text-white',
    'warm-mesh':
      'bg-gradient-to-br from-[#faf8f5] via-[#fdf3f4] to-[#eefaf3] text-[#18141a]',
    'geometric-rings':
      'bg-gradient-to-br from-[#161119] via-[#2b0c15] to-[#0c261b] text-white',
  }

  return (
    <div className={cn('relative overflow-hidden', surfaceStyles[theme], className)}>
      {/* Animated Ambient Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Subtle dot grid texture */}
        <div
          className={cn(
            'absolute inset-0 opacity-70',
            theme === 'warm-mesh' ? 'bg-editorial-dots' : 'bg-editorial-dots-light',
          )}
        />

        {/* Floating Organic Blob 1 */}
        <div
          className={cn(
            'animate-blob-slow absolute -top-28 -left-24 h-80 w-80 rounded-full blur-3xl md:h-[28rem] md:w-[28rem]',
            theme === 'merlot-aurora' && 'bg-[#ff4d6d]/25',
            theme === 'emerald-waves' && 'bg-[#4ade80]/20',
            theme === 'warm-mesh' && 'bg-[#a20019]/10',
            theme === 'geometric-rings' && 'bg-[#a20019]/30',
          )}
        />

        {/* Floating Organic Blob 2 */}
        <div
          className={cn(
            'animate-blob-reverse absolute -right-24 -bottom-28 h-80 w-80 rounded-full blur-3xl md:h-[30rem] md:w-[30rem]',
            theme === 'merlot-aurora' && 'bg-[#16a34a]/25',
            theme === 'emerald-waves' && 'bg-[#d99b26]/22',
            theme === 'warm-mesh' && 'bg-[#0e7c4b]/12',
            theme === 'geometric-rings' && 'bg-[#16a34a]/22',
          )}
        />

        {/* Warm Gold Core Glow */}
        <div
          className={cn(
            'animate-blob-slow absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl',
            theme === 'warm-mesh' ? 'bg-[#d99b26]/12' : 'bg-[#f0b940]/14',
          )}
        />

        {/* Rotating Geometric Orbital Rings */}
        <svg
          className={cn(
            'animate-ring-slow absolute -top-20 -right-20 h-[340px] w-[340px] md:h-[460px] md:w-[460px]',
            theme === 'warm-mesh' ? 'text-[#a20019]/10' : 'text-white/10',
          )}
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="1" strokeDasharray="8 10" />
          <circle cx="200" cy="200" r="135" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 8" />
          <polygon
            points="200,50 330,275 70,275"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.55"
          />
          <circle cx="200" cy="20" r="5" fill="#F0B940" opacity="0.6" />
          <circle cx="380" cy="200" r="4" fill="#4ADE80" opacity="0.6" />
        </svg>

        {/* Secondary Floating Geometric Shapes (Bottom Left) */}
        <svg
          className={cn(
            'animate-blob-reverse absolute -bottom-16 -left-16 h-64 w-64',
            theme === 'warm-mesh' ? 'text-[#0e7c4b]/12' : 'text-white/10',
          )}
          viewBox="0 0 240 240"
          fill="none"
        >
          <rect
            x="40"
            y="40"
            width="140"
            height="140"
            rx="34"
            transform="rotate(18 110 110)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="150" cy="90" r="42" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" />
        </svg>
      </div>

      {/* Content Layer */}
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export default AnimatedShapeBackdrop
