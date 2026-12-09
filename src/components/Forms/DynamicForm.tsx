'use client'

import React, { useState } from 'react'
import type { Form } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'

/**
 * Universal CMS Form Renderer wired to POST /api/forms/submit.
 * Every submission triggers dual branded Cloudflare Email Service notifications
 * (Submitter Confirmation + CMS-configured Admin Notification with Reply-To).
 */
export const DynamicForm: React.FC<{ form: Form }> = ({ form }) => {
  const [values, setValues] = useState<Record<string, string>>({})
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const submissionData = Object.entries(values).map(([field, value]) => ({
        field,
        value: String(value ?? ''),
      }))

      const res = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId: form.id,
          submissionData,
          honeypot,
        }),
      })

      const data = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not send your message. Please try again.')
        setSubmitting(false)
        return
      }

      setSubmitted(true)
    } catch {
      setError('Network error sending your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-[#ECFDF5] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0E7C4B] text-white">
          <AppIcon name="check-circle" size={28} />
        </div>
        <h3 className="mt-4 font-display text-2xl font-extrabold text-[#064E3B]">
          Message Sent Successfully!
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#065F46]">
          Thank you for reaching out to Joyous Charity Organization. We&apos;ve sent a confirmation
          to your inbox and our team will respond shortly.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-lg shadow-black/[0.04] sm:p-8"
    >
      <input
        type="text"
        name="website_url_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(form.fields || []).map((field, idx) => {
          const f = field as {
            id?: string
            blockType: string
            name?: string
            label?: string
            required?: boolean
            width?: number
            options?: { label: string; value: string }[]
          }

          if (!f.name) return null
          const isFullWidth = !f.width || f.width >= 75 || f.blockType === 'textarea'

          return (
            <div key={f.id || f.name + idx} className={isFullWidth ? 'sm:col-span-2' : ''}>
              {f.blockType === 'checkbox' ? (
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    required={Boolean(f.required)}
                    checked={values[f.name] === 'Yes'}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [f.name!]: e.target.checked ? 'Yes' : 'No' }))
                    }
                    className="h-4 w-4 rounded border-neutral-300 text-[#A20019]"
                  />
                  <span>
                    {f.label || f.name} {f.required ? '*' : ''}
                  </span>
                </label>
              ) : (
                <>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                    {f.label || f.name} {f.required ? '*' : ''}
                  </label>
                  {f.blockType === 'textarea' ? (
                    <textarea
                      required={Boolean(f.required)}
                      rows={4}
                      value={values[f.name] || ''}
                      onChange={(e) => setValues((prev) => ({ ...prev, [f.name!]: e.target.value }))}
                      className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-[#A20019] focus:outline-none"
                    />
                  ) : f.blockType === 'select' ? (
                    <select
                      required={Boolean(f.required)}
                      value={values[f.name] || ''}
                      onChange={(e) => setValues((prev) => ({ ...prev, [f.name!]: e.target.value }))}
                      className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-[#A20019] focus:outline-none"
                    >
                      <option value="">Select an option</option>
                      {(f.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={
                        f.blockType === 'email'
                          ? 'email'
                          : f.blockType === 'number'
                            ? 'number'
                            : 'text'
                      }
                      required={Boolean(f.required)}
                      value={values[f.name] || ''}
                      onChange={(e) => setValues((prev) => ({ ...prev, [f.name!]: e.target.value }))}
                      className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-[#A20019] focus:outline-none"
                    />
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#A20019] to-[#c8102e] px-6 py-3.5 font-display text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 disabled:opacity-55 sm:w-auto"
      >
        <AppIcon name="mail" size={16} />
        <span>{submitting ? 'Sending...' : form.submitButtonLabel || 'Send Message'}</span>
      </button>
    </form>
  )
}

export default DynamicForm
