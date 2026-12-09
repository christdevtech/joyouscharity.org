import React from 'react'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { VolunteerWizard } from '@/components/Forms/VolunteerWizard'
import { AppIcon } from '@/components/Icons/AppIcon'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Volunteer & Become a Member',
  description:
    'Join Joyous Charity Organization as a local or international volunteer across 23+ specialist areas in education, health, agriculture, media, fundraising, and community outreach.',
  path: '/volunteer',
})

const HIGHLIGHTS = [
  {
    icon: 'globe',
    title: 'Local & International Roles',
    desc: 'Serve on the ground in Cameroon or remotely as a grant writer, ambassador, designer, or fundraiser.',
  },
  {
    icon: 'shield-check',
    title: 'Private Document Handling',
    desc: 'Uploaded CVs and photos are stored securely in our private admin-only vault—never exposed publicly.',
  },
  {
    icon: 'heart-handshake',
    title: 'Real Community Impact',
    desc: 'Join an active, welcoming network dedicated to Love, Transformation, and Greatness.',
  },
]

export default function VolunteerPage() {
  return (
    <div>
      <AnimatedShapeBackdrop theme="emerald-waves" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="user-plus" size={14} />
              Get Involved
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              Become a Joyous Charity Volunteer
            </h1>
            <p className="mt-4 text-base text-white/85">
              Whether you&apos;re a teacher, doctor, agricultural expert, storyteller, lawyer, or
              compassionate supporter anywhere in the world—your skills can brighten a child&apos;s
              future.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.title}
                className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019]">
                  <AppIcon name={h.icon} size={22} />
                </div>
                <h2 className="mt-4 font-display text-lg font-extrabold text-[#18141A]">
                  {h.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#524B57]">{h.desc}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-8">
            <VolunteerWizard />
          </div>
        </div>
      </div>
    </div>
  )
}
