import React from 'react'
import Link from 'next/link'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { AppIcon } from '@/components/Icons/AppIcon'

export default function NotFoundPage() {
  return (
    <AnimatedShapeBackdrop theme="warm-mesh" className="py-24 sm:py-32">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FDF2F4] text-[#A20019] shadow-sm">
          <AppIcon name="compass" size={32} />
        </div>
        <h1 className="mt-6 font-display text-4xl font-extrabold text-[#18141A] sm:text-5xl">
          We Couldn&apos;t Find That Page
        </h1>
        <p className="mt-4 text-base text-[#524B57]">
          The link may have moved during our website redesign. Use the quick links below or press{' '}
          <kbd className="rounded bg-white px-2 py-0.5 text-xs font-bold shadow-xs">Ctrl + K</kbd>{' '}
          to search anything across Joyous Charity.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#A20019] px-6 py-3 text-sm font-bold text-white shadow"
          >
            Go Home
          </Link>
          <Link
            href="/programs"
            className="rounded-full bg-[#0E7C4B] px-6 py-3 text-sm font-bold text-white shadow"
          >
            Active Fundraising
          </Link>
          <Link
            href="/news"
            className="rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-[#18141A]"
          >
            News &amp; Stories
          </Link>
          <Link
            href="/donate"
            className="rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-[#18141A]"
          >
            Donate
          </Link>
        </div>
      </div>
    </AnimatedShapeBackdrop>
  )
}
