'use client'

import React, { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CopyFieldButtonProps {
  label: string
  value: string
  className?: string
}

/** One-click Copy button with instant feedback for Mobile Money, IBAN, SWIFT & Account numbers */
export const CopyFieldButton: React.FC<CopyFieldButtonProps> = ({ label, value, className }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 rounded-xl border border-neutral-200/90 bg-white/90 px-3.5 py-2.5 transition hover:border-[#A20019]/40',
        className,
      )}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          {label}
        </div>
        <div className="truncate font-mono text-sm font-bold text-[#18141A]">{value}</div>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
          copied
            ? 'bg-[#0E7C4B] text-white'
            : 'bg-[#FAF8F5] text-[#18141A] hover:bg-[#A20019] hover:text-white',
        )}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        <span>{copied ? 'Copied!' : 'Copy'}</span>
      </button>
    </div>
  )
}

export default CopyFieldButton
