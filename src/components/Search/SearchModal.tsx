'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Search, X } from 'lucide-react'

interface SearchResult {
  id: number | string
  title: string
  excerpt: string
  categoryLabel: string
  url: string
}

const QUICK_LINKS = [
  { label: 'Active Fundraising Campaigns', href: '/programs', tag: 'Give' },
  { label: 'Donate via CamerPay / MoMo / Bank', href: '/donate', tag: 'Donate' },
  { label: 'Become a Volunteer', href: '/volunteer', tag: 'Join' },
  { label: 'Newsletters & Annual Reports (EN/FR)', href: '/reports', tag: 'PDFs' },
  { label: 'Photo & Video Gallery', href: '/gallery', tag: 'Media' },
]

export const SearchModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => inputRef.current?.focus(), 60)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  useEffect(() => {
    if (query.trim().length < 2) {
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        })
        const data = (await res.json()) as { results?: SearchResult[] }
        setResults(data.results || [])
      } catch {
        // Ignore abort
      } finally {
        setLoading(false)
      }
    }, 220)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const visibleResults = query.trim().length < 2 ? [] : results

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-md sm:pt-28"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
              <Search size={20} className="shrink-0 text-[#A20019]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search fundraising campaigns, programs, stories, reports, or team..."
                className="w-full bg-transparent text-base text-[#18141A] placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-[#18141A]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {loading && (
                <div className="py-8 text-center text-sm text-neutral-500">Searching...</div>
              )}

              {!loading && query.trim().length >= 2 && visibleResults.length === 0 && (
                <div className="py-8 text-center text-sm text-neutral-500">
                  No matches found for &ldquo;{query}&rdquo;. Try searching &ldquo;education&rdquo;,
                  &ldquo;orphanage&rdquo;, &ldquo;pads&rdquo;, or &ldquo;agriculture&rdquo;.
                </div>
              )}

              {!loading && visibleResults.length > 0 && (
                <div className="space-y-1.5">
                  {visibleResults.map((item) => (
                    <Link
                      key={item.id}
                      href={item.url}
                      onClick={onClose}
                      className="group flex items-start justify-between gap-3 rounded-xl p-3 transition hover:bg-[#FAF8F5]"
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded-full bg-[#FDF2F4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A20019]">
                          {item.categoryLabel}
                        </span>
                        <div className="mt-1 font-display text-sm font-bold text-[#18141A] group-hover:text-[#A20019]">
                          {item.title}
                        </div>
                        {item.excerpt && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-neutral-500">
                            {item.excerpt}
                          </p>
                        )}
                      </div>
                      <ArrowRight
                        size={16}
                        className="mt-2 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[#A20019]"
                      />
                    </Link>
                  ))}
                </div>
              )}

              {query.trim().length < 2 && (
                <div>
                  <div className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Quick Destinations
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {QUICK_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className="flex items-center justify-between rounded-xl border border-neutral-100 px-3.5 py-2.5 text-sm font-semibold text-[#18141A] transition hover:border-[#A20019]/30 hover:bg-[#FDF2F4]/60 hover:text-[#A20019]"
                      >
                        <span>{item.label}</span>
                        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                          {item.tag}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SearchModal
