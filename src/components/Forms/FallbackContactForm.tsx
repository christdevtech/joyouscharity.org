'use client'

import React, { useState } from 'react'
import { AppIcon } from '@/components/Icons/AppIcon'

export const FallbackContactForm: React.FC = () => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('General Inquiry')
  const [message, setMessage] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, phone, subject, message, honeypot }),
      })
      const data = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not send message.')
        setSubmitting(false)
        return
      }
      setSent(true)
    } catch {
      setError('Network error sending message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-[#ECFDF5] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0E7C4B] text-white">
          <AppIcon name="check-circle" size={28} />
        </div>
        <h3 className="mt-4 font-display text-2xl font-extrabold text-[#064E3B]">
          Thank You — Message Sent!
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#065F46]">
          We&apos;ve sent a confirmation email to <strong>{email}</strong> and notified our team in
          Buea. We&apos;ll reply promptly!
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl shadow-black/[0.04] sm:p-8"
    >
      <input
        type="text"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-neutral-700">First Name *</label>
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-neutral-700">Last Name</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-neutral-700">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-neutral-700">Phone / WhatsApp</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+237 ..."
            className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-neutral-700">Topic</label>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
        >
          <option value="General Inquiry">General Inquiry</option>
          <option value="Donation & Sponsorship">Donation &amp; Sponsorship</option>
          <option value="Partnership / Collaboration">Partnership / Collaboration</option>
          <option value="Scholarship / Community Support">Scholarship / Community Support</option>
          <option value="Media & Press">Media &amp; Press</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-neutral-700">Your Message *</label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help or collaborate together?"
          className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-[#A20019] focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#A20019] to-[#c8102e] px-7 py-3.5 font-display text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 disabled:opacity-55"
      >
        <AppIcon name="mail" size={16} />
        <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
      </button>
    </form>
  )
}

export default FallbackContactForm
