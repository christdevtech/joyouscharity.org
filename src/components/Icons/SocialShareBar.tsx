'use client'

import React, { useState } from 'react'
import { AppIcon } from '@/components/Icons/AppIcon'

export interface SocialShareBarProps {
  title: string
  url: string
  summary?: string
  compact?: boolean
  className?: string
}

/**
 * Reusable Social Share Bar using our centralized Social Media SVG icon set.
 * Enables 1-click sharing of Fundraising Campaigns, Programs, and News Posts
 * across WhatsApp, Facebook, X, LinkedIn, Telegram, Email, and Copy Link.
 */
export const SocialShareBar: React.FC<SocialShareBarProps> = ({
  title,
  url,
  summary,
  compact = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false)

  const encodedUrl = encodeURIComponent(url)
  const shareText = summary ? `${title} — ${summary}` : title
  const encodedText = encodeURIComponent(shareText)
  const encodedTitle = encodeURIComponent(title)

  const channels = [
    {
      label: 'Share on WhatsApp',
      icon: 'social-whatsapp' as const,
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`,
      hoverClass: 'hover:bg-[#25D366] hover:text-white hover:border-[#25D366]',
    },
    {
      label: 'Share on Facebook',
      icon: 'social-facebook' as const,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      hoverClass: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]',
    },
    {
      label: 'Share on X',
      icon: 'social-x' as const,
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      hoverClass: 'hover:bg-[#111111] hover:text-white hover:border-[#111111]',
    },
    {
      label: 'Share on LinkedIn',
      icon: 'social-linkedin' as const,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      hoverClass: 'hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]',
    },
    {
      label: 'Share on Telegram',
      icon: 'social-telegram' as const,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      hoverClass: 'hover:bg-[#229ED9] hover:text-white hover:border-[#229ED9]',
    },
    {
      label: 'Share via Email',
      icon: 'mail' as const,
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`,
      hoverClass: 'hover:bg-[#A20019] hover:text-white hover:border-[#A20019]',
    },
  ]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard API fallback ignored silently
    }
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {!compact && (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 mr-1">
          <AppIcon name="share-2" size={14} />
          Share
        </span>
      )}

      {channels.map((ch) => (
        <a
          key={ch.icon}
          href={ch.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ch.label}
          title={ch.label}
          className={`inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-all duration-200 hover:-translate-y-0.5 ${
            compact ? 'h-8 w-8' : 'h-9 w-9'
          } ${ch.hoverClass}`}
        >
          <AppIcon name={ch.icon} size={compact ? 15 : 16} />
        </a>
      ))}

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Link copied' : 'Copy link'}
        title={copied ? 'Link copied!' : 'Copy link'}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all duration-200 ${
          compact ? 'h-8' : 'h-9'
        } ${
          copied
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#A20019] hover:text-[#A20019]'
        }`}
      >
        <AppIcon name={copied ? 'check-circle' : 'external-link'} size={14} />
        <span>{copied ? 'Copied' : 'Copy Link'}</span>
      </button>
    </div>
  )
}

export default SocialShareBar
