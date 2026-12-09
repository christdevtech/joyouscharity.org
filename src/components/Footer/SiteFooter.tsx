import React from 'react'
import Link from 'next/link'
import type { Footer as FooterType, SiteSetting } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { BrandMark } from '@/components/Brand/BrandMark'

const PLATFORM_TO_ICON: Record<string, string> = {
  facebook: 'social-facebook',
  instagram: 'social-instagram',
  twitter: 'social-x',
  linkedin: 'social-linkedin',
  youtube: 'social-youtube',
  whatsapp: 'social-whatsapp',
  tiktok: 'social-tiktok',
  telegram: 'social-telegram',
}

const DEFAULT_SOCIALS = [
  { platform: 'facebook', url: 'https://www.facebook.com/jcorganization1/', icon: 'social-facebook' },
  { platform: 'twitter', url: 'https://twitter.com/joyousCharity', icon: 'social-x' },
  { platform: 'instagram', url: 'https://www.instagram.com/joyouscharityorganization/', icon: 'social-instagram' },
  {
    platform: 'linkedin',
    url: 'https://www.linkedin.com/in/joyous-charity-organization-0977211b4/',
    icon: 'social-linkedin',
  },
  {
    platform: 'youtube',
    url: 'https://www.youtube.com/channel/UClOmj2H42cOgO8hnjGSeKHA',
    icon: 'social-youtube',
  },
]

const DEFAULT_COLUMNS = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', url: '/' },
      { label: 'About Us & Story', url: '/about' },
      { label: 'Team & Ambassadors', url: '/team' },
      { label: 'News & Field Stories', url: '/news' },
      { label: 'Photo & Video Gallery', url: '/gallery' },
    ],
  },
  {
    heading: 'Programs & Giving',
    links: [
      { label: 'Active Fundraising Campaigns', url: '/programs?fundraising=open' },
      { label: 'All Humanitarian Programs', url: '/programs' },
      { label: 'Donate via CamerPay / Bank', url: '/donate' },
      { label: 'Reports & Newsletters (EN/FR)', url: '/reports' },
      { label: 'Volunteer With Us', url: '/volunteer' },
    ],
  },
]

export const SiteFooter: React.FC<{
  footer?: FooterType | null
  siteSettings?: SiteSetting | null
}> = ({ footer, siteSettings }) => {
  const orgName = siteSettings?.organizationName || 'Joyous Charity Organization'
  const slogan = siteSettings?.slogan || "Let's Smile Together"
  const motto = siteSettings?.motto || 'Love – Transformation – Greatness'
  const regNo = siteSettings?.registrationNumber || 'N°442/G. 37/C84/VOL I/SAAJP'
  const email = siteSettings?.email || 'info@joyouscharity.org'
  const phone = siteSettings?.primaryPhone || '+(237) 674 928 982'
  const secondaryPhone = siteSettings?.secondaryPhone || '+(237) 652 001 944'
  const whatsapp = (siteSettings?.whatsappNumber || '237674928982').replace(/\D/g, '')
  const address = siteSettings?.address || 'Untarred Malingo Street, Molyko-Buea, Cameroon'
  const mapsUrl = siteSettings?.googleMapsUrl || 'https://maps.google.com/?q=4.154889,9.286583'

  const socials =
    siteSettings?.socialLinks && siteSettings.socialLinks.length > 0
      ? siteSettings.socialLinks.map((s) => ({
          platform: s.platform,
          url: s.url,
          icon: s.icon || PLATFORM_TO_ICON[s.platform] || 'globe',
        }))
      : DEFAULT_SOCIALS

  const columns =
    footer?.columns && footer.columns.length > 0
      ? footer.columns.map((col) => ({
          heading: col.heading,
          links: (col.links || []).map((l) => ({
            label: l.link?.label || 'Link',
            url: l.link?.url || '/',
          })),
        }))
      : DEFAULT_COLUMNS

  const currentYear = new Date().getFullYear()
  const cta = footer?.ctaBanner
  const showCtaBanner = cta?.enabled !== false
  const ctaHeading =
    cta?.heading || 'Help Us Fund Our Active Campaigns & Transform Lives Today'
  const ctaBody =
    cta?.body ||
    "Give directly toward Back-to-School scholarships, Orphanage feeding, Clean Water, Sanitary Pads, or Women's Empowerment via CamerPay, PayPal, or Bank Transfer."
  const ctaPrimaryLabel = cta?.primaryLabel || 'Donate Now'
  const ctaPrimaryUrl = cta?.primaryUrl || '/donate'
  const ctaSecondaryLabel = cta?.secondaryLabel || 'Join as Volunteer'
  const ctaSecondaryUrl = cta?.secondaryUrl || '/volunteer'

  const legalLinks =
    footer?.legalLinks && footer.legalLinks.length > 0
      ? footer.legalLinks.map((l) => ({
          label: l.link?.label || 'Link',
          url: l.link?.url || '/',
        }))
      : [
          { label: 'Transparency Reports', url: '/reports' },
          { label: 'Contact', url: '/contact' },
          { label: 'Staff CMS Login', url: '/admin' },
        ]

  return (
    <footer className="relative mt-20 text-white">
      {/* Sculpted Organic Wave Top Transition — isolated above the dark footer so ambient blobs never tint the page background */}
      <div
        className="pointer-events-none relative z-10 -mb-px w-full overflow-hidden leading-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-12 w-full sm:h-20"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44C260 88 520 76 760 38C1000 0 1240 12 1440 42V84H0V44Z"
            fill="#241720"
            fillOpacity="0.35"
          />
          <path
            d="M0 32C240 84 480 84 720 42C960 0 1200 0 1440 48V84H0V32Z"
            fill="#140d12"
          />
        </svg>
      </div>

      {/* Dark Footer Body — ambient glow shapes & dot texture are strictly clipped inside this container */}
      <div className="relative overflow-hidden bg-[#140d12] pb-20 md:pb-0">
        {/* Subtle Animated Ambient Background Shapes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="animate-blob-slow absolute top-16 -left-24 h-80 w-80 rounded-full bg-[#A20019]/20 blur-3xl" />
          <div className="animate-blob-reverse absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-[#0E7C4B]/20 blur-3xl" />
          <div className="bg-editorial-dots-light absolute inset-0 opacity-30" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
        {/* Elevated Overlapping CTA Strip (CMS-Editable in Footer Global) */}
        {showCtaBanner && (
          <div className="mb-14 rounded-3xl border border-white/10 bg-gradient-to-r from-[#A20019] via-[#840014] to-[#0E7C4B] p-6 shadow-2xl sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                <AppIcon name="sparkles" size={13} />
                {slogan}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {ctaHeading}
              </h2>
              <p className="mt-2 text-sm text-white/85 sm:text-base">{ctaBody}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
              <Link
                href={ctaPrimaryUrl}
                className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#A20019] shadow-lg transition hover:-translate-y-0.5"
              >
                <AppIcon name="hand-heart" size={17} />
                <span>{ctaPrimaryLabel}</span>
              </Link>
              {ctaSecondaryLabel && ctaSecondaryUrl && (
                <Link
                  href={ctaSecondaryUrl}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <AppIcon name="user-plus" size={17} />
                  <span>{ctaSecondaryLabel}</span>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Main 4-Column Footer Grid */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandMark
                media={siteSettings?.logoDark || siteSettings?.logo}
                alt={orgName}
                size={52}
                className="h-13 w-13 shrink-0 ring-2 ring-[#F0B940]/40"
              />
              <div>
                <div className="font-display text-lg font-extrabold text-white">{orgName}</div>
                <div className="text-xs font-semibold text-[#86EFAC]">{motto}</div>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-white/75">
              {footer?.missionSummary ||
                'Empowering orphans, youths, widows, and persons with disabilities in Cameroon through education, menstrual dignity, sustainable agriculture, and community care.'}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white/80">
              <AppIcon name="shield-check" size={16} className="text-[#4ADE80]" />
              <span>Legalized NGO · {regNo}</span>
            </div>

            {/* Social Media Icon Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.platform + s.url}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Joyous Charity on ${s.platform}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition hover:-translate-y-0.5 hover:border-[#F0B940] hover:bg-[#A20019] hover:text-white"
                >
                  <AppIcon name={s.icon} size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {columns.slice(0, 2).map((col) => (
            <div key={col.heading} className="lg:col-span-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F0B940]">
                {col.heading}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.url + l.label}>
                    <Link
                      href={l.url}
                      className="text-white/75 transition hover:pl-1 hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Interactive Buea Office Contact & Map Card */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F0B940]">
              Visit &amp; Reach Us
            </h3>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <div className="space-y-3 text-sm text-white/85">
                <div className="flex items-start gap-3">
                  <AppIcon name="map-pin" size={18} className="mt-0.5 shrink-0 text-[#F0B940]" />
                  <span>{address}</span>
                </div>
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-3 transition hover:text-[#86EFAC]"
                >
                  <AppIcon name="phone" size={17} className="shrink-0 text-[#4ADE80]" />
                  <span>
                    {phone}
                    {secondaryPhone ? ` · ${secondaryPhone}` : ''}
                  </span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 transition hover:text-[#FDE68A]"
                >
                  <AppIcon name="mail" size={17} className="shrink-0 text-[#F0B940]" />
                  <span>{email}</span>
                </a>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E7C4B] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                >
                  <AppIcon name="social-whatsapp" size={15} />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <AppIcon name="external-link" size={14} />
                  <span>Open in Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <div>
            © {currentYear} {orgName}. {footer?.copyrightNotice || 'All rights reserved.'}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {legalLinks.map((l) => (
              <Link key={l.url + l.label} href={l.url} className="hover:text-white">
                {l.label}
              </Link>
            ))}
            {!legalLinks.some((l) => l.url === '/admin') && (
              <Link href="/admin" className="hover:text-white">
                Staff CMS Login
              </Link>
            )}
          </div>
        </div>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
