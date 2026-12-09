'use client'

import React, { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { AppIcon } from '@/components/Icons/AppIcon'
import { formatCurrency } from '@/lib/utils'

interface ReceiptStatus {
  reference: string
  status: string
  amountUsd: number
  amountXaf: number
  currency: 'USD' | 'XAF'
  campaignTitle: string
  isSandbox: boolean
}

function formatSlugLabel(slug: string): string {
  if (!slug || slug === 'general') return 'General Humanitarian Fund'
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function ThankYouInner() {
  const searchParams = useSearchParams()
  const ref = searchParams.get('ref') || ''
  const campaignSlug = searchParams.get('campaign') || ''
  const [data, setData] = useState<ReceiptStatus | null>(null)
  const [loading, setLoading] = useState(Boolean(ref))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!ref) return
    let active = true
    let polls = 0

    const check = async () => {
      try {
        const res = await fetch(`/api/donations/camerpay/status?ref=${encodeURIComponent(ref)}`)
        if (!res.ok) throw new Error('Could not find receipt')
        const json = (await res.json()) as ReceiptStatus
        if (!active) return
        setData(json)
        setLoading(false)

        if ((json.status === 'pending' || json.status === 'processing') && polls < 10) {
          polls += 1
          setTimeout(check, 5000)
        }
      } catch {
        if (!active) return
        setError('Unable to verify your donation receipt right now.')
        setLoading(false)
      }
    }

    check()
    return () => {
      active = false
    }
  }, [ref])

  const isDirectLinkReturn = !ref
  const isCompleted = isDirectLinkReturn || data?.status === 'completed'
  const isFailed = data?.status === 'failed' || data?.status === 'cancelled'
  const campaignLabel = data?.campaignTitle || formatSlugLabel(campaignSlug)
  const campaignHref =
    campaignSlug && campaignSlug !== 'general' ? `/programs/${encodeURIComponent(campaignSlug)}` : '/programs'

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-xl sm:p-10">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg ${
            isCompleted ? 'bg-[#0E7C4B]' : isFailed ? 'bg-[#A20019]' : 'bg-[#D99B26]'
          }`}
        >
          <AppIcon
            name={isCompleted ? 'check-circle' : isFailed ? 'help-circle' : 'clock'}
            size={32}
          />
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold text-[#18141A]">
          {loading
            ? 'Verifying Your Donation...'
            : isDirectLinkReturn
              ? 'Thank You for Your Generosity!'
              : isCompleted
                ? 'Thank You — Gift Confirmed!'
                : isFailed
                  ? 'Payment Not Completed'
                  : 'Payment Pending Confirmation'}
        </h1>

        {isDirectLinkReturn && (
          <div className="mt-4 space-y-3">
            <p className="text-base leading-relaxed text-neutral-600">
              Thank you for supporting{' '}
              <strong className="text-[#18141A]">{campaignLabel}</strong> through Joyous Charity
              Organization. Your official CamerPay receipt has been issued and your contribution
              helps bring smiles and lasting transformation across Cameroon.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] px-4 py-1.5 text-xs font-bold text-[#0E7C4B]">
              <AppIcon name="heart" size={14} />
              <span>Let’s Smile Together — Love · Transformation · Greatness</span>
            </div>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {data && (
          <div className="mt-6 space-y-2 rounded-2xl bg-[#FAF8F5] p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Reference</span>
              <span className="font-mono font-bold">{data.reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Campaign</span>
              <span className="font-bold">{data.campaignTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Amount</span>
              <span className="font-bold text-[#0E7C4B]">
                {formatCurrency(data.amountUsd, 'USD')} ({formatCurrency(data.amountXaf, 'XAF')})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Status</span>
              <span className="font-bold uppercase">{data.status}</span>
            </div>
            {data.isSandbox && (
              <div className="mt-2 rounded-lg bg-amber-100 px-3 py-1.5 text-center text-xs font-bold text-amber-900">
                CamerPay Sandbox Test Mode Transaction
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={campaignHref}
            className="rounded-full bg-[#A20019] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#820014]"
          >
            {campaignSlug && campaignSlug !== 'general'
              ? 'View Campaign Progress'
              : 'Explore Active Campaigns'}
          </Link>
          <Link
            href="/"
            className="rounded-full border border-neutral-200 px-6 py-3 text-sm font-bold text-[#18141A] transition hover:bg-[#FAF8F5]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function DonateThankYouPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-neutral-500">Loading receipt...</div>}>
      <ThankYouInner />
    </Suspense>
  )
}
