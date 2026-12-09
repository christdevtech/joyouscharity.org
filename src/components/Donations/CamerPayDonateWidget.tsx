'use client'

import React, { useMemo, useState } from 'react'
import type { DonationSetting, Program } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { cn, formatCurrency } from '@/lib/utils'
import type { CamerPayMethod } from '@/utilities/camerpay'

interface CamerPayDonateWidgetProps {
  campaigns: Program[]
  donationSettings?: DonationSetting | null
  initialCampaignSlug?: string
  compact?: boolean
}

const DEFAULT_USD_PRESETS = [
  { amount: 10, impactLabel: 'School books & supplies' },
  { amount: 25, impactLabel: 'Sanitary pads for 5 girls' },
  { amount: 50, impactLabel: 'Orphanage weekly meals' },
  { amount: 100, impactLabel: 'Vocational skills support' },
]

const PAYMENT_OPTIONS: {
  id: '' | CamerPayMethod
  label: string
  sublabel: string
  icon: string
}[] = [
  { id: '', label: 'All Methods (Choose on Checkout)', sublabel: 'MoMo, Orange, Card, PayPal', icon: 'wallet' },
  { id: 'mtn_momo', label: 'MTN Mobile Money', sublabel: 'Cameroon MoMo', icon: 'smartphone' },
  { id: 'orange_money', label: 'Orange Money', sublabel: 'Cameroon OM', icon: 'smartphone' },
  { id: 'stripe', label: 'Visa / Mastercard', sublabel: 'International Cards', icon: 'credit-card' },
  { id: 'paypal', label: 'PayPal', sublabel: 'Global PayPal', icon: 'globe' },
]

export const CamerPayDonateWidget: React.FC<CamerPayDonateWidgetProps> = ({
  campaigns,
  donationSettings,
  initialCampaignSlug,
  compact = false,
}) => {
  const initialCampaign = useMemo(
    () => campaigns.find((c) => c.slug === initialCampaignSlug),
    [campaigns, initialCampaignSlug],
  )

  const rate = Number(donationSettings?.camerpay?.usdToXafRate || 615)
  const isEnabled = donationSettings?.camerpay?.enabled !== false

  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    initialCampaign ? String(initialCampaign.id) : '',
  )
  const [currency, setCurrency] = useState<'USD' | 'XAF'>('USD')
  const [amount, setAmount] = useState<string>('25')
  const [paymentMethod, setPaymentMethod] = useState<'' | CamerPayMethod>('')
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [donorPhone, setDonorPhone] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [donorMessage, setDonorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activeCampaign = useMemo(
    () => campaigns.find((c) => String(c.id) === selectedCampaignId),
    [campaigns, selectedCampaignId],
  )

  const presets = useMemo(() => {
    const base =
      activeCampaign?.presetAmountsUsd && activeCampaign.presetAmountsUsd.length > 0
        ? activeCampaign.presetAmountsUsd
        : DEFAULT_USD_PRESETS

    return base.map((p) => ({
      usd: p.amount,
      xaf: Math.round((p.amount * rate) / 500) * 500,
      impactLabel: p.impactLabel || '',
    }))
  }, [activeCampaign, rate])

  const numericAmount = Number(amount) || 0
  const xafEquivalent = currency === 'XAF' ? Math.round(numericAmount) : Math.round(numericAmount * rate)
  const usdEquivalent =
    currency === 'USD' ? numericAmount : Math.round((numericAmount / rate) * 100) / 100

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/donations/camerpay/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: selectedCampaignId || undefined,
          donorName: isAnonymous ? 'Anonymous Supporter' : donorName,
          donorEmail: donorEmail || undefined,
          donorPhone: donorPhone || undefined,
          amount: numericAmount,
          currency,
          paymentMethod: paymentMethod || undefined,
          isAnonymous,
          donorMessage: donorMessage || undefined,
        }),
      })

      const data = (await res.json()) as { payUrl?: string; error?: string }
      if (!res.ok || !data.payUrl) {
        setError(data.error || 'Could not start online checkout. Please try another method below.')
        setSubmitting(false)
        return
      }

      window.location.href = data.payUrl
    } catch {
      setError('Network error reaching CamerPay. Please try again or use a direct channel below.')
      setSubmitting(false)
    }
  }

  if (!isEnabled) return null

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-xl shadow-black/[0.05]',
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8',
      )}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E7C4B]">
            <AppIcon name="shield-check" size={14} />
            Secure CamerPay Checkout
          </span>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-[#18141A]">
            Donate Online Instantly
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            MTN Mobile Money, Orange Money, Visa/Mastercard &amp; PayPal via camerpay.biz
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="inline-flex rounded-full border border-neutral-200 bg-[#FAF8F5] p-1">
          {(['USD', 'XAF'] as const).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => {
                if (curr === currency) return
                setCurrency(curr)
                setAmount(curr === 'XAF' ? String(Math.max(1000, Math.round(xafEquivalent / 500) * 500)) : String(Math.max(5, Math.round(usdEquivalent))))
              }}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                currency === curr ? 'bg-[#A20019] text-white shadow-xs' : 'text-neutral-600 hover:text-[#18141A]',
              )}
            >
              {curr === 'USD' ? 'USD ($)' : 'XAF (FCFA)'}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Campaign Selector */}
        {campaigns.length > 0 && (
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
              Choose a Fundraising Campaign or Fund
            </label>
            <select
              value={selectedCampaignId}
              onChange={(e) => setSelectedCampaignId(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-[#FAF8F5] px-4 py-3 text-sm font-semibold text-[#18141A] focus:border-[#A20019] focus:bg-white focus:outline-none"
            >
              <option value="">General Humanitarian Fund (Where Needed Most)</option>
              {campaigns.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.title}
                  {c.financialTarget ? ` (Goal: $${c.financialTarget.toLocaleString()})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 2. Amount Presets + Custom Input */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-600">
            Select Gift Amount ({currency})
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {presets.map((p) => {
              const presetVal = currency === 'USD' ? p.usd : p.xaf
              const active = Number(amount) === presetVal
              return (
                <button
                  key={p.usd}
                  type="button"
                  onClick={() => setAmount(String(presetVal))}
                  className={cn(
                    'flex flex-col items-start rounded-xl border p-3 text-left transition',
                    active
                      ? 'border-[#A20019] bg-[#FDF2F4] text-[#A20019] ring-1 ring-[#A20019]'
                      : 'border-neutral-200 bg-white text-[#18141A] hover:border-[#A20019]/40',
                  )}
                >
                  <span className="font-display text-lg font-extrabold">
                    {currency === 'USD' ? `$${p.usd}` : `${p.xaf.toLocaleString()}`}
                  </span>
                  {p.impactLabel && (
                    <span className="mt-0.5 line-clamp-1 text-[11px] font-medium text-neutral-500">
                      {p.impactLabel}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-bold text-neutral-400">
                {currency === 'USD' ? '$' : 'XAF'}
              </span>
              <input
                type="number"
                min={currency === 'USD' ? 1 : 350}
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Custom amount"
                className="w-full rounded-xl border border-neutral-200 bg-white py-3 pr-4 pl-14 font-display text-base font-bold text-[#18141A] focus:border-[#A20019] focus:outline-none"
              />
            </div>
            <div className="shrink-0 rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-right text-xs">
              <div className="text-neutral-500">Processed in XAF</div>
              <div className="font-bold text-[#0E7C4B]">{formatCurrency(xafEquivalent, 'XAF')}</div>
            </div>
          </div>
        </div>

        {/* 3. Payment Method Preference */}
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-600">
            Payment Method
          </label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((opt) => {
              const active = paymentMethod === opt.id
              return (
                <button
                  key={opt.id || 'all'}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition',
                    active
                      ? 'border-[#0E7C4B] bg-[#ECFDF5] text-[#0E7C4B]'
                      : 'border-neutral-200 bg-white text-[#18141A] hover:border-neutral-300',
                  )}
                >
                  <AppIcon name={opt.icon} size={18} className="shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{opt.label}</div>
                    <div className="truncate text-[11px] text-neutral-500">{opt.sublabel}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 4. Donor Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Full Name {!isAnonymous && '*'}
            </label>
            <input
              type="text"
              required={!isAnonymous}
              disabled={isAnonymous}
              value={isAnonymous ? 'Anonymous Supporter' : donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#A20019] focus:outline-none disabled:bg-neutral-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Email (for Official Receipt) *
            </label>
            <input
              type="email"
              required
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Phone Number (Optional — helpful for MoMo/OM)
            </label>
            <input
              type="tel"
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              placeholder="+237 6XX XXX XXX"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-600">
              Message of Encouragement (Optional)
            </label>
            <input
              type="text"
              value={donorMessage}
              onChange={(e) => setDonorMessage(e.target.value)}
              placeholder="e.g. For the children at Dorcas Orphanage"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-600">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 text-[#A20019] focus:ring-[#A20019]"
          />
          <span>Make my donation anonymous</span>
        </label>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || xafEquivalent < 350}
          className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#A20019] via-[#c8102e] to-[#0E7C4B] px-6 py-4 font-display text-base font-extrabold text-white shadow-lg shadow-[#A20019]/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-55"
        >
          <AppIcon name="hand-heart" size={19} />
          <span>
            {submitting
              ? 'Connecting to CamerPay Checkout...'
              : `Donate ${formatCurrency(usdEquivalent, 'USD')} (${formatCurrency(xafEquivalent, 'XAF')})`}
          </span>
        </button>
      </form>
    </div>
  )
}

export default CamerPayDonateWidget
