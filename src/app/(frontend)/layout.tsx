import React from 'react'
import type { Metadata } from 'next'
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google'
import { SiteHeader } from '@/components/Header/SiteHeader'
import { SiteFooter } from '@/components/Footer/SiteFooter'
import { getSiteGlobals } from '@/lib/cms/queries'
import { buildSeoMetadata, getCanonicalSiteUrl } from '@/lib/seo/buildMetadata'
import './globals.css'

export const dynamic = 'force-dynamic'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
  weight: ['500', '600', '700', '800'],
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

export async function generateMetadata(): Promise<Metadata> {
  const { siteSettings } = await getSiteGlobals()
  const siteUrl = getCanonicalSiteUrl()
  const orgName = siteSettings?.organizationName || 'Joyous Charity Organization'
  const slogan = siteSettings?.slogan || "Let's Smile Together"
  const base = buildSeoMetadata({
    title: `${orgName} — ${slogan}`,
    absoluteTitle: `${orgName} — ${slogan}`,
    path: '/',
    imageCandidates: [siteSettings?.defaultOgImage],
    siteSettings,
  })

  return {
    ...base,
    metadataBase: new URL(siteUrl),
    title: {
      default: `${orgName} — ${slogan}`,
      template: `%s | ${orgName}`,
    },
    icons: {
      icon: '/images/joyous-charity-logo.png',
      apple: '/images/joyous-charity-logo.png',
    },
  }
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const { siteSettings, header, footer } = await getSiteGlobals()
  const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(/\/$/, '')

  const ngoJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: siteSettings?.organizationName || 'Joyous Charity Organization',
    alternateName: 'Joyous Charity',
    slogan: siteSettings?.slogan || "Let's Smile Together",
    url: siteUrl,
    email: siteSettings?.email || 'info@joyouscharity.org',
    telephone: siteSettings?.primaryPhone || '+237674928982',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Untarred Malingo Street, Molyko',
      addressLocality: 'Buea',
      addressRegion: 'Southwest Region',
      addressCountry: 'CM',
    },
  }

  return (
    <html lang="en" className={`${outfit.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#FAF8F5] text-[#18141A] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ngoJsonLd) }}
        />
        <SiteHeader header={header} siteSettings={siteSettings} />
        <main className="min-h-[65vh]">{children}</main>
        <SiteFooter footer={footer} siteSettings={siteSettings} />
      </body>
    </html>
  )
}
