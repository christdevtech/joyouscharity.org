'use client'

import React, { useState } from 'react'
import { VOLUNTEER_AREAS } from '@/collections/VolunteerApplications'
import { AppIcon } from '@/components/Icons/AppIcon'
import { cn } from '@/lib/utils'

/**
 * Motivating 3-step Volunteer & Membership Application Wizard.
 * Submits multipart/form-data to POST /api/volunteer/apply (storing Photo & CV
 * privately in R2_PRIVATE and sending dual branded Confirmation + Admin emails).
 */
export const VolunteerWizard: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reference, setReference] = useState<string | null>(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [country, setCountry] = useState('Cameroon')
  const [address, setAddress] = useState('')
  const [age, setAge] = useState('')
  const [sex, setSex] = useState('')
  const [maritalStatus, setMaritalStatus] = useState('')
  const [highestQualification, setHighestQualification] = useState('')
  const [volunteerArea, setVolunteerArea] = useState<string>(VOLUNTEER_AREAS[0])
  const [motivation, setMotivation] = useState('')
  const [hasPriorNgoExperience, setHasPriorNgoExperience] = useState(false)
  const [previousNgoName, setPreviousNgoName] = useState('')
  const [previousNgoRole, setPreviousNgoRole] = useState('')
  const [statementOnJoyousCharity, setStatementOnJoyousCharity] = useState('')
  const [isLeaderElsewhere, setIsLeaderElsewhere] = useState(false)
  const [referralSource, setReferralSource] = useState('')
  const [agreedToRules, setAgreedToRules] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [honeypot, setHoneypot] = useState('')

  const handleNext = () => {
    setError(null)
    if (step === 1 && (!fullName.trim() || !email.trim() || !phone.trim() || !country.trim())) {
      setError('Please fill in your full name, email, phone, and country before continuing.')
      return
    }
    if (step === 2 && !volunteerArea) {
      setError('Please choose your preferred volunteer area.')
      return
    }
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!motivation.trim()) {
      setError('Please share briefly why you would like to volunteer with Joyous Charity.')
      return
    }
    if (!agreedToRules) {
      setError('Please check the agreement box to submit your application.')
      return
    }

    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('fullName', fullName)
      fd.append('email', email)
      fd.append('phone', phone)
      fd.append('country', country)
      fd.append('address', address)
      if (age) fd.append('age', age)
      if (sex) fd.append('sex', sex)
      if (maritalStatus) fd.append('maritalStatus', maritalStatus)
      fd.append('highestQualification', highestQualification)
      fd.append('volunteerArea', volunteerArea)
      fd.append('motivation', motivation)
      fd.append('hasPriorNgoExperience', String(hasPriorNgoExperience))
      fd.append('previousNgoName', previousNgoName)
      fd.append('previousNgoRole', previousNgoRole)
      fd.append('statementOnJoyousCharity', statementOnJoyousCharity)
      fd.append('isLeaderElsewhere', String(isLeaderElsewhere))
      fd.append('referralSource', referralSource)
      fd.append('agreedToRules', String(agreedToRules))
      fd.append('companyWebsite', honeypot)
      if (photoFile) fd.append('photo', photoFile)
      if (cvFile) fd.append('cv', cvFile)

      const res = await fetch('/api/volunteer/apply', {
        method: 'POST',
        body: fd,
      })

      const data = (await res.json()) as { success?: boolean; reference?: string; error?: string }
      if (!res.ok || !data.success) {
        setError(data.error || 'Submission failed. Please check your details and try again.')
        setSubmitting(false)
        return
      }

      setReference(data.reference || 'JCO-VOL')
    } catch {
      setError('Network error submitting your application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (reference) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-[#ECFDF5] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#0E7C4B] text-white shadow-lg">
          <AppIcon name="check-circle" size={32} />
        </div>
        <h3 className="mt-4 font-display text-2xl font-extrabold text-[#064E3B]">
          Thank You for Applying to Volunteer!
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#065F46]">
          Your application reference is <strong>{reference}</strong>. We&apos;ve sent a confirmation
          email to <strong>{email}</strong> and notified our Volunteer Coordination team.
        </p>
      </div>
    )
  }

  const steps = [
    { num: 1 as const, label: 'Personal Info' },
    { num: 2 as const, label: 'Role & Documents' },
    { num: 3 as const, label: 'Motivation & Submit' },
  ]

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl shadow-black/[0.04] sm:p-8">
      {/* Progress Steps */}
      <div className="mb-8 flex items-center justify-between gap-2">
        {steps.map((s) => {
          const active = step === s.num
          const done = step > s.num
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => s.num < step && setStep(s.num)}
              className={cn(
                'flex flex-1 items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition',
                active
                  ? 'border-[#A20019] bg-[#FDF2F4] text-[#A20019]'
                  : done
                    ? 'border-emerald-200 bg-[#ECFDF5] text-[#0E7C4B]'
                    : 'border-neutral-200 bg-[#FAF8F5] text-neutral-500',
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold',
                  active
                    ? 'bg-[#A20019] text-white'
                    : done
                      ? 'bg-[#0E7C4B] text-white'
                      : 'bg-neutral-200 text-neutral-600',
                )}
              >
                {done ? '✓' : s.num}
              </span>
              <span className="hidden text-xs font-bold sm:inline">{s.label}</span>
            </button>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Hidden Honeypot */}
        <input
          type="text"
          name="companyWebsite"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 ..."
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Country *</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  City / Address (Optional)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Age</label>
                <input
                  type="number"
                  min={16}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Gender</label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                >
                  <option value="">Select</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="unspecified">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Preferred Area of Volunteering *
                </label>
                <select
                  required
                  value={volunteerArea}
                  onChange={(e) => setVolunteerArea(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium focus:border-[#A20019] focus:outline-none"
                >
                  {VOLUNTEER_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Highest Qualification / Profession
                </label>
                <input
                  type="text"
                  value={highestQualification}
                  onChange={(e) => setHighestQualification(e.target.value)}
                  placeholder="e.g. B.Sc. Nursing, Agricultural Engineer, Student"
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Marital Status (Optional)
              </label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none sm:w-1/2"
              >
                <option value="">Select</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-[#FAF8F5] p-4">
                <label className="block text-xs font-bold text-[#18141A]">
                  Applicant Photo (Optional · JPG/PNG/WebP, max 5 MB)
                </label>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Stored securely in our private admin-only vault.
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="mt-2.5 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#A20019] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </div>
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-[#FAF8F5] p-4">
                <label className="block text-xs font-bold text-[#18141A]">
                  CV / Resume (Optional · PDF/DOC/DOCX, max 5 MB)
                </label>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Stored securely in our private admin-only vault.
                </p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  className="mt-2.5 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0E7C4B] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Why would you like to volunteer with Joyous Charity? *
              </label>
              <textarea
                required
                rows={4}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Share your heart for serving vulnerable communities and how you hope to contribute..."
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:border-[#A20019] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-700">
              <input
                type="checkbox"
                checked={hasPriorNgoExperience}
                onChange={(e) => setHasPriorNgoExperience(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-[#A20019]"
              />
              <span>I have previously volunteered with an NGO or community organization</span>
            </label>

            {hasPriorNgoExperience && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#FAF8F5] p-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={previousNgoName}
                  onChange={(e) => setPreviousNgoName(e.target.value)}
                  placeholder="Previous NGO / Organization Name"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={previousNgoRole}
                  onChange={(e) => setPreviousNgoRole(e.target.value)}
                  placeholder="Your Role / Responsibilities"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                What inspires you about Joyous Charity&apos;s mission? (Optional)
              </label>
              <textarea
                rows={3}
                value={statementOnJoyousCharity}
                onChange={(e) => setStatementOnJoyousCharity(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm focus:border-[#A20019] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={referralSource}
                onChange={(e) => setReferralSource(e.target.value)}
                placeholder="How did you hear about Joyous Charity?"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
              />
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-600">
                <input
                  type="checkbox"
                  checked={isLeaderElsewhere}
                  onChange={(e) => setIsLeaderElsewhere(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-[#A20019]"
                />
                <span>I am a founder/leader of another organization</span>
              </label>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[#A20019]/20 bg-[#FDF2F4]/60 p-4 text-xs font-medium text-[#18141A]">
              <input
                type="checkbox"
                required
                checked={agreedToRules}
                onChange={(e) => setAgreedToRules(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#A20019]"
              />
              <span>
                I agree to uphold Joyous Charity Organization&apos;s values of Love, Transformation,
                Greatness, child safeguarding, and community respect. *
              </span>
            </label>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="rounded-xl border border-neutral-200 px-5 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-50"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-[#A20019] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#7A0013]"
            >
              <span>Continue</span>
              <AppIcon name="arrow-right" size={16} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#A20019] to-[#0E7C4B] px-7 py-3 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 disabled:opacity-55"
            >
              <AppIcon name="user-plus" size={17} />
              <span>{submitting ? 'Submitting Application...' : 'Submit Volunteer Application'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default VolunteerWizard
