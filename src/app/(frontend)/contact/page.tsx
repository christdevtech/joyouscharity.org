import React from 'react'
import type { Metadata } from 'next'
import { AnimatedShapeBackdrop } from '@/components/motion/AnimatedShapeBackdrop'
import { Reveal } from '@/components/motion/Reveal'
import { DynamicForm } from '@/components/Forms/DynamicForm'
import { FallbackContactForm } from '@/components/Forms/FallbackContactForm'
import { AppIcon } from '@/components/Icons/AppIcon'
import { getContactForm, getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata } from '@/lib/seo/buildMetadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildSeoMetadata({
  title: 'Contact Joyous Charity Organization',
  description:
    'Reach our Molyko-Buea, Cameroon office by phone, WhatsApp, email, or online contact form.',
  path: '/contact',
})

export default async function ContactPage() {
  const [{ siteSettings }, contactForm] = await Promise.all([getSiteGlobals(), getContactForm()])

  const address = siteSettings?.address || 'Untarred Malingo Street, Molyko-Buea, Cameroon'
  const email = siteSettings?.email || 'info@joyouscharity.org'
  const phone = siteSettings?.primaryPhone || '+(237) 674 928 982'
  const secondaryPhone = siteSettings?.secondaryPhone || '+(237) 652 001 944'
  const whatsapp = (siteSettings?.whatsappNumber || '237674928982').replace(/\D/g, '')
  const mapsUrl = siteSettings?.googleMapsUrl || 'https://maps.google.com/?q=4.154889,9.286583'

  return (
    <div>
      <AnimatedShapeBackdrop theme="merlot-aurora" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <AppIcon name="mail" size={14} />
              Get In Touch
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold text-white sm:text-5xl">
              Let&apos;s Connect &amp; Smile Together
            </h1>
            <p className="mt-4 text-base text-white/85">
              Have a question about donating, partnering internationally, volunteering, or
              supporting a specific community project? Our team in Buea responds promptly.
            </p>
          </Reveal>
        </div>
      </AnimatedShapeBackdrop>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-xs">
              <h2 className="font-display text-xl font-extrabold text-[#18141A]">
                Buea Headquarters
              </h2>
              <div className="mt-5 space-y-4 text-sm text-[#524B57]">
                <div className="flex items-start gap-3">
                  <AppIcon name="map-pin" size={18} className="mt-0.5 shrink-0 text-[#A20019]" />
                  <span>{address}</span>
                </div>
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-3 hover:text-[#A20019]"
                >
                  <AppIcon name="phone" size={18} className="shrink-0 text-[#0E7C4B]" />
                  <span>
                    {phone}
                    {secondaryPhone ? ` · ${secondaryPhone}` : ''}
                  </span>
                </a>
                <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-[#A20019]">
                  <AppIcon name="mail" size={18} className="shrink-0 text-[#D99B26]" />
                  <span>{email}</span>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E7C4B] px-4 py-3 text-xs font-bold text-white hover:bg-[#0a5e39]"
                >
                  <AppIcon name="social-whatsapp" size={16} />
                  <span>WhatsApp Us</span>
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-[#FAF8F5] px-4 py-3 text-xs font-bold text-[#18141A] hover:border-[#A20019]"
                >
                  <AppIcon name="external-link" size={15} />
                  <span>Open in Maps</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {contactForm ? <DynamicForm form={contactForm} /> : <FallbackContactForm />}
          </div>
        </div>
      </div>
    </div>
  )
}
