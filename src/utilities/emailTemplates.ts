/**
 * Branded responsive HTML + Plain-Text Email Template Engine for Joyous Charity.
 *
 * Single source of truth for all transactional emails (Contact/Forms, Volunteer
 * Applications, Donations & Receipts). Dynamically resolves organization name,
 * logo, slogan, motto, legal registration number, office address, phone/WhatsApp,
 * email, and sender settings from Payload's `SiteSettings` global so any update
 * made in the CMS immediately applies to all future emails.
 *
 * Uses table-based inline-styled markup with explicit `valign="top"` and
 * `vertical-align:top` (zero stray pre-line indentation whitespace) for pixel-crisp
 * rendering across Gmail, Outlook, Apple Mail, Yahoo, and mobile clients.
 */

import type { Media, SiteSetting } from '@/payload-types'
import { mapPublicR2Url } from '@/lib/utils'

export interface EmailFieldItem {
  label: string
  value: string
}

export interface ResolvedEmailBrand {
  orgName: string
  shortName: string
  slogan: string
  motto: string
  regNo: string
  address: string
  primaryPhone: string
  secondaryPhone?: string
  whatsappUrl: string
  email: string
  googleMapsUrl?: string
  siteUrl: string
  logoUrl: string
  fromAddress: string
  fromName: string
}

export interface BrandedEmailOptions {
  preheader: string
  badge?: string
  heading: string
  greeting?: string
  introParagraphs: string[]
  fields?: EmailFieldItem[]
  highlightBox?: {
    title: string
    body: string
  }
  cta?: {
    label: string
    url: string
  }
  outroNote?: string
  siteUrl?: string
  logoUrl?: string
  siteSettings?: Partial<SiteSetting> | null
}

export interface RenderedEmail {
  html: string
  text: string
}

const PALETTE = {
  merlot: '#A20019',
  merlotDark: '#7A0013',
  green: '#0E7C4B',
  gold: '#D99B26',
  goldLight: '#FDE68A',
  ivory: '#FAF8F5',
  ink: '#18141A',
  muted: '#524D59',
  subtle: '#706A78',
  border: '#E7DFD8',
} as const

const DEFAULT_BRAND = {
  orgName: 'Joyous Charity Organization',
  shortName: 'Joyous Charity',
  slogan: "Let's Smile Together",
  motto: 'Love · Transformation · Greatness',
  regNo: 'N°442/G. 37/C84/VOL I/SAAJP',
  address: 'Untarred Malingo Street, Molyko-Buea, Southwest Region, Cameroon',
  primaryPhone: '+(237) 674 928 982',
  whatsappNumber: '237674928982',
  email: 'info@joyouscharity.org',
  fromAddress: 'notifications@joyouscharity.org',
} as const

export const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** Formats multi-line text safely as HTML `<br />` lines with no leading/trailing indentation gaps */
const formatMultilineHtml = (input: string): string =>
  escapeHtml(input.trim()).replace(/\r?\n/g, '<br />')

export const htmlToPlainText = (html: string): string =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr|h1|h2|h3|h4|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()

function resolveAbsoluteMediaUrl(media: SiteSetting['logo'], siteUrl: string): string | undefined {
  if (!media || typeof media !== 'object') return undefined
  const m = media as Partial<Media>
  const mapped = mapPublicR2Url(m.url)
  if (!mapped) return undefined
  if (/^https?:\/\//i.test(mapped)) return mapped
  return `${siteUrl}${mapped.startsWith('/') ? '' : '/'}${mapped}`
}

/**
 * Single source of truth resolving all organization details for emails from `SiteSettings`.
 * Whenever office address, phone, WhatsApp, email, registration number, slogan, logo,
 * or sender settings change in Payload Admin → Site Settings, all future emails update automatically.
 */
export function resolveEmailBrand(
  siteSettings?: Partial<SiteSetting> | null,
  explicitSiteUrl?: string,
  explicitLogoUrl?: string,
): ResolvedEmailBrand {
  const siteUrl = (
    explicitSiteUrl ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'https://joyouscharity.org'
  ).replace(/\/$/, '')

  const orgName = siteSettings?.organizationName?.trim() || DEFAULT_BRAND.orgName
  const shortName = siteSettings?.shortName?.trim() || DEFAULT_BRAND.shortName
  const slogan = siteSettings?.slogan?.trim() || DEFAULT_BRAND.slogan
  const motto = siteSettings?.motto?.trim() || DEFAULT_BRAND.motto

  const rawReg = siteSettings?.registrationNumber?.trim() || DEFAULT_BRAND.regNo
  const regNo = /^registration/i.test(rawReg) ? rawReg : `Registration No: ${rawReg}`

  const address = siteSettings?.address?.trim() || DEFAULT_BRAND.address
  const primaryPhone = siteSettings?.primaryPhone?.trim() || DEFAULT_BRAND.primaryPhone
  const secondaryPhone = siteSettings?.secondaryPhone?.trim() || undefined

  const waDigits = (siteSettings?.whatsappNumber || primaryPhone || DEFAULT_BRAND.whatsappNumber).replace(
    /\D/g,
    '',
  )
  const whatsappUrl = `https://wa.me/${waDigits || DEFAULT_BRAND.whatsappNumber}`

  const email = siteSettings?.email?.trim() || DEFAULT_BRAND.email
  const googleMapsUrl = siteSettings?.googleMapsUrl?.trim() || undefined

  const cmsLogoUrl = resolveAbsoluteMediaUrl(siteSettings?.logo, siteUrl)
  const logoUrl = explicitLogoUrl || cmsLogoUrl || `${siteUrl}/images/joyous-charity-logo.png`

  const fromAddress =
    siteSettings?.emailSettings?.fromAddress?.trim() ||
    process.env.EMAIL_FROM_ADDRESS ||
    DEFAULT_BRAND.fromAddress
  const fromName =
    siteSettings?.emailSettings?.fromName?.trim() ||
    process.env.EMAIL_FROM_NAME ||
    orgName

  return {
    orgName,
    shortName,
    slogan,
    motto,
    regNo,
    address,
    primaryPhone,
    secondaryPhone,
    whatsappUrl,
    email,
    googleMapsUrl,
    siteUrl,
    logoUrl,
    fromAddress,
    fromName,
  }
}

/** Resolves the outgoing `from` address object from `SiteSettings` for `payload.sendEmail(...)` */
export function resolveEmailSender(siteSettings?: Partial<SiteSetting> | null): {
  address: string
  name: string
} {
  const brand = resolveEmailBrand(siteSettings)
  return { address: brand.fromAddress, name: brand.fromName }
}

/** Resolves Admin notification recipient list: per-form override → SiteSettings → SiteSettings.email */
export function resolveAdminRecipients(
  siteSettings?: Partial<SiteSetting> | null,
  overrideEmails?: Array<{ email?: string | null }> | null,
): string[] {
  const overrides =
    overrideEmails?.map((a) => a.email?.trim()).filter((e): e is string => Boolean(e)) || []
  if (overrides.length > 0) return overrides

  const globals =
    siteSettings?.emailSettings?.adminNotificationEmails
      ?.map((a) => a.email?.trim())
      .filter((e): e is string => Boolean(e)) || []
  if (globals.length > 0) return globals

  return [siteSettings?.email?.trim() || DEFAULT_BRAND.email]
}

export function buildBrandedEmail(opts: BrandedEmailOptions): RenderedEmail {
  const brand = resolveEmailBrand(opts.siteSettings, opts.siteUrl, opts.logoUrl)

  const fieldsHtml =
    opts.fields && opts.fields.length > 0
      ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;border:1px solid ${PALETTE.border};border-radius:12px;border-collapse:separate;border-spacing:0;overflow:hidden;table-layout:fixed;">${opts.fields
          .map((f, idx) => {
            const isLast = idx === opts.fields!.length - 1
            const rowBg = idx % 2 === 0 ? '#FFFFFF' : PALETTE.ivory
            const borderBottom = isLast ? 'none' : `1px solid ${PALETTE.border}`
            const displayValue = f.value && f.value.trim().length > 0 ? f.value : '—'
            return `<tr style="background-color:${rowBg};"><td width="35%" valign="top" align="left" style="padding:13px 16px;font-size:13px;line-height:1.55;font-weight:700;color:${PALETTE.ink};background-color:${rowBg};border-bottom:${borderBottom};vertical-align:top;word-break:break-word;">${escapeHtml(f.label.trim())}</td><td width="65%" valign="top" align="left" style="padding:13px 16px;font-size:14px;line-height:1.55;font-weight:400;color:${PALETTE.muted};background-color:${rowBg};border-bottom:${borderBottom};vertical-align:top;word-break:break-word;">${formatMultilineHtml(displayValue)}</td></tr>`
          })
          .join('')}</table>`
      : ''

  const highlightHtml = opts.highlightBox
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:22px 0;background-color:#ECFDF5;border-left:4px solid ${PALETTE.green};border-radius:8px;border-collapse:separate;"><tr><td valign="top" style="padding:16px 18px;vertical-align:top;"><div style="font-size:12px;line-height:1.4;font-weight:700;color:${PALETTE.green};text-transform:uppercase;letter-spacing:0.06em;margin:0 0 6px 0;">${escapeHtml(opts.highlightBox.title.trim())}</div><div style="font-size:14px;line-height:1.6;color:${PALETTE.ink};margin:0;">${formatMultilineHtml(opts.highlightBox.body)}</div></td></tr></table>`
    : ''

  const ctaHtml = opts.cta
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 8px 0;"><tr><td align="center" valign="middle" style="border-radius:999px;background-color:${PALETTE.merlot};"><a href="${escapeHtml(opts.cta.url)}" target="_blank" style="display:inline-block;padding:13px 28px;font-size:14px;line-height:1.2;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:999px;">${escapeHtml(opts.cta.label)} &rarr;</a></td></tr></table>`
    : ''

  const phoneLineHtml = [
    `<a href="${escapeHtml(brand.whatsappUrl)}" style="color:#86EFAC;text-decoration:none;font-weight:600;">${escapeHtml(brand.primaryPhone)}</a>`,
    brand.secondaryPhone
      ? `<span style="color:#D6D0D8;">${escapeHtml(brand.secondaryPhone)}</span>`
      : null,
  ]
    .filter(Boolean)
    .join(' &nbsp;/&nbsp; ')

  const addressHtml = brand.googleMapsUrl
    ? `<a href="${escapeHtml(brand.googleMapsUrl)}" target="_blank" style="color:#D6D0D8;text-decoration:none;">${formatMultilineHtml(brand.address)}</a>`
    : formatMultilineHtml(brand.address)

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:${PALETTE.ivory};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${PALETTE.ink};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${PALETTE.ivory};padding:32px 14px;">
    <tr>
      <td align="center" valign="top">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(24,20,26,0.08);border:1px solid ${PALETTE.border};">
          <!-- Gold / Green Accent Hairline -->
          <tr>
            <td style="height:4px;line-height:4px;font-size:4px;background:linear-gradient(90deg,${PALETTE.gold} 0%,${PALETTE.goldLight} 45%,${PALETTE.green} 100%);">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="background-color:${PALETTE.merlot};background:linear-gradient(135deg,${PALETTE.merlot} 0%,${PALETTE.merlotDark} 100%);padding:26px 32px;text-align:left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="72" valign="middle" style="padding-right:16px;vertical-align:middle;">
                    <img src="${escapeHtml(brand.logoUrl)}" alt="${escapeHtml(brand.orgName)}" width="56" height="56" style="display:block;width:56px;height:56px;border-radius:50%;border:2px solid rgba(253,230,138,0.65);background-color:#FFFFFF;" />
                  </td>
                  <td valign="middle" style="vertical-align:middle;">
                    <div style="font-size:11px;line-height:1.3;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${PALETTE.goldLight};margin:0 0 4px 0;">${escapeHtml(brand.slogan)}</div>
                    <div style="font-size:21px;line-height:1.2;font-weight:800;color:#FFFFFF;letter-spacing:-0.01em;margin:0;">${escapeHtml(brand.orgName)}</div>
                    <div style="margin-top:8px;height:3px;width:52px;background-color:${PALETTE.green};border-radius:999px;line-height:3px;font-size:3px;">&nbsp;</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td valign="top" style="padding:32px;vertical-align:top;">
              ${
                opts.badge
                  ? `<div style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#FDF2F4;color:${PALETTE.merlot};font-size:11px;line-height:1.3;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;margin:0 0 14px 0;">${escapeHtml(opts.badge)}</div>`
                  : ''
              }
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:800;color:${PALETTE.ink};">${escapeHtml(opts.heading)}</h1>
              ${
                opts.greeting
                  ? `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:${PALETTE.ink};font-weight:600;">${escapeHtml(opts.greeting)}</p>`
                  : ''
              }
              ${opts.introParagraphs
                .map(
                  (p) =>
                    `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:${PALETTE.muted};">${formatMultilineHtml(p)}</p>`,
                )
                .join('')}
              ${fieldsHtml}
              ${highlightHtml}
              ${ctaHtml}
              ${
                opts.outroNote
                  ? `<p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:${PALETTE.subtle};">${formatMultilineHtml(opts.outroNote)}</p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Dynamic Organization Footer (Synced with Site Settings) -->
          <tr>
            <td valign="top" style="background-color:${PALETTE.ink};padding:24px 32px;color:#D6D0D8;font-size:12px;line-height:1.7;vertical-align:top;">
              <div style="font-weight:700;color:#FFFFFF;font-size:13px;margin:0 0 6px 0;">${escapeHtml(brand.orgName)} &mdash; ${escapeHtml(brand.motto)}</div>
              <div style="margin:0 0 4px 0;">${addressHtml}</div>
              <div style="margin:0 0 4px 0;">Phone / WhatsApp: ${phoneLineHtml}</div>
              <div style="margin:0 0 10px 0;">Email: <a href="mailto:${escapeHtml(brand.email)}" style="color:${PALETTE.goldLight};text-decoration:none;font-weight:600;">${escapeHtml(brand.email)}</a></div>
              <div style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.12);color:#A8A0AE;font-size:11px;line-height:1.5;">${escapeHtml(brand.regNo)} &nbsp;&middot;&nbsp; <a href="${escapeHtml(brand.siteUrl)}" style="color:#D6D0D8;text-decoration:underline;">${escapeHtml(brand.siteUrl)}</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const phonesText = [brand.primaryPhone, brand.secondaryPhone].filter(Boolean).join(' / ')
  const textParts: string[] = [
    `${brand.orgName} — ${brand.slogan}`,
    '='.repeat(48),
    opts.badge ? `[${opts.badge.toUpperCase()}]` : '',
    opts.heading,
    '',
    opts.greeting || '',
    ...opts.introParagraphs,
    '',
  ]

  if (opts.fields && opts.fields.length > 0) {
    textParts.push('DETAILS:')
    for (const f of opts.fields) {
      textParts.push(`- ${f.label}: ${(f.value || '—').trim()}`)
    }
    textParts.push('')
  }

  if (opts.highlightBox) {
    textParts.push(`${opts.highlightBox.title.toUpperCase()}:`)
    textParts.push(opts.highlightBox.body.trim())
    textParts.push('')
  }

  if (opts.cta) {
    textParts.push(`${opts.cta.label}: ${opts.cta.url}`)
    textParts.push('')
  }

  if (opts.outroNote) {
    textParts.push(opts.outroNote.trim())
    textParts.push('')
  }

  textParts.push('-'.repeat(48))
  textParts.push(`${brand.orgName} (${brand.motto})`)
  textParts.push(brand.address)
  textParts.push(`Phone / WhatsApp: ${phonesText} | Email: ${brand.email}`)
  textParts.push(`${brand.regNo} | ${brand.siteUrl}`)

  return {
    html,
    text: textParts.filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n').trim(),
  }
}

/** Dual-email builder for general website forms (Contact, Partnership, Newsletter) */
export function buildDualFormEmails(params: {
  formTitle: string
  submitterName?: string
  submitterEmail?: string
  fields: EmailFieldItem[]
  confirmationMessage?: string
  adminSubmissionUrl: string
  siteUrl?: string
  siteSettings?: Partial<SiteSetting> | null
}) {
  const brand = resolveEmailBrand(params.siteSettings, params.siteUrl)

  const submitter = buildBrandedEmail({
    preheader: `Thank you for contacting ${brand.orgName}. We have received your submission.`,
    badge: 'Confirmation Received',
    heading: 'Thank you for reaching out',
    greeting: params.submitterName ? `Dear ${params.submitterName},` : 'Hello,',
    introParagraphs: [
      params.confirmationMessage ||
        `We have received your "${params.formTitle}" submission. Our team reviews every message carefully and will respond to you as soon as possible.`,
    ],
    fields: params.fields,
    highlightBox: {
      title: 'Need an urgent response?',
      body: `You can also reach our team directly on WhatsApp or phone at ${brand.primaryPhone}, or email us at ${brand.email}.`,
    },
    cta: {
      label: 'Explore Our Programs',
      url: `${brand.siteUrl}/programs`,
    },
    outroNote: `With gratitude, The ${brand.orgName} Team`,
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  const hasEmailField = params.fields.some((f) => /email/i.test(f.label))
  const admin = buildBrandedEmail({
    preheader: `New "${params.formTitle}" submission received on ${brand.siteUrl.replace(/^https?:\/\//, '')}.`,
    badge: `New ${params.formTitle}`,
    heading: 'New Website Form Submission',
    introParagraphs: [
      `A visitor has just submitted the "${params.formTitle}" form on the ${brand.shortName} website. Hit Reply in your email client to respond directly to the sender.`,
    ],
    fields: [
      { label: 'Form', value: params.formTitle },
      ...(!hasEmailField && params.submitterEmail
        ? [{ label: 'Sender Email', value: params.submitterEmail }]
        : []),
      { label: 'Submitted At (UTC)', value: new Date().toISOString().replace('T', ' ').slice(0, 19) },
      ...params.fields,
    ],
    cta: {
      label: 'Open Submission in Admin Panel',
      url: params.adminSubmissionUrl,
    },
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  return { submitter, admin }
}

/** Dual-email builder for Volunteer / Membership Applications */
export function buildDualVolunteerEmails(params: {
  applicantName: string
  applicantEmail: string
  volunteerArea: string
  country: string
  phone: string
  qualification?: string
  motivation?: string
  hasCV: boolean
  hasPhoto: boolean
  applicationId: string | number
  adminReviewUrl: string
  siteUrl?: string
  siteSettings?: Partial<SiteSetting> | null
}) {
  const brand = resolveEmailBrand(params.siteSettings, params.siteUrl)

  const submitter = buildBrandedEmail({
    preheader: `We received your ${brand.shortName} volunteer application (#JCO-VOL-${params.applicationId}).`,
    badge: 'Volunteer Application Received',
    heading: 'Welcome — Your Application Has Been Received!',
    greeting: `Dear ${params.applicantName},`,
    introParagraphs: [
      `Thank you for stepping forward to volunteer with ${brand.orgName}. People like you make our work with orphans, youths, widows, and persons with disabilities possible.`,
      'Our Volunteer Coordination team has received your application and uploaded documents. We will review your profile and follow up with you shortly.',
    ],
    fields: [
      { label: 'Reference ID', value: `JCO-VOL-${params.applicationId}` },
      { label: 'Volunteer Area', value: params.volunteerArea },
      { label: 'Country', value: params.country },
      { label: 'Phone', value: params.phone },
      {
        label: 'Documents Received',
        value:
          [params.hasPhoto ? 'Photo' : null, params.hasCV ? 'CV / Resume' : null]
            .filter(Boolean)
            .join(', ') || 'None uploaded',
      },
    ],
    highlightBox: {
      title: 'What Happens Next?',
      body: '1. Our team reviews your application and area of expertise.\n2. We contact you via email or WhatsApp for a brief onboarding conversation.\n3. You join our volunteer network and upcoming outreach initiatives.',
    },
    cta: {
      label: 'See Our Ongoing Programs',
      url: `${brand.siteUrl}/programs`,
    },
    outroNote: `${brand.slogan} — ${brand.orgName}`,
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  const admin = buildBrandedEmail({
    preheader: `New Volunteer Application from ${params.applicantName} (${params.volunteerArea}).`,
    badge: 'New Volunteer Application',
    heading: `${params.applicantName} applied to volunteer`,
    introParagraphs: [
      'A new volunteer application has been submitted on the website. Uploaded Photo/CV files are stored securely in the private bucket and can be accessed from the Payload Admin Panel below.',
    ],
    fields: [
      { label: 'Reference ID', value: `JCO-VOL-${params.applicationId}` },
      { label: 'Full Name', value: params.applicantName },
      { label: 'Email', value: params.applicantEmail },
      { label: 'Phone', value: params.phone },
      { label: 'Country', value: params.country },
      { label: 'Volunteer Area', value: params.volunteerArea },
      ...(params.qualification ? [{ label: 'Qualification', value: params.qualification }] : []),
      {
        label: 'Attachments (Private R2)',
        value:
          [params.hasPhoto ? 'Applicant Photo' : null, params.hasCV ? 'CV / Resume' : null]
            .filter(Boolean)
            .join(', ') || 'None',
      },
    ],
    highlightBox: params.motivation
      ? {
          title: 'Applicant Motivation',
          body: params.motivation.slice(0, 800) + (params.motivation.length > 800 ? '…' : ''),
        }
      : undefined,
    cta: {
      label: 'Review Application & Private Files in Admin',
      url: params.adminReviewUrl,
    },
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  return { submitter, admin }
}

/** Dual-email builder for completed Donations (CamerPay or verified manual gifts) */
export function buildDualDonationEmails(params: {
  donorName: string
  donorEmail?: string
  campaignTitle: string
  amountDisplay: string
  paymentMethod: string
  reference: string
  donorMessage?: string
  adminDonationUrl: string
  siteUrl?: string
  siteSettings?: Partial<SiteSetting> | null
}) {
  const brand = resolveEmailBrand(params.siteSettings, params.siteUrl)

  const submitter = buildBrandedEmail({
    preheader: `Thank you for your generous ${params.amountDisplay} gift to ${params.campaignTitle}!`,
    badge: 'Donation Receipt',
    heading: `Thank you for supporting ${params.campaignTitle}!`,
    greeting: `Dear ${params.donorName},`,
    introParagraphs: [
      `Your generous gift of ${params.amountDisplay} has been received and credited toward "${params.campaignTitle}". Because of you, vulnerable children, youths, widows, and persons with disabilities in Cameroon can smile brighter today.`,
    ],
    fields: [
      { label: 'Receipt Reference', value: params.reference },
      { label: 'Campaign / Fund', value: params.campaignTitle },
      { label: 'Amount Received', value: params.amountDisplay },
      { label: 'Payment Method', value: params.paymentMethod },
      { label: 'Date (UTC)', value: new Date().toISOString().replace('T', ' ').slice(0, 19) },
    ],
    highlightBox: {
      title: 'Official NGO Record',
      body: `${brand.orgName} is a legally registered NGO in Cameroon (${brand.regNo}). Keep this email for your giving records.`,
    },
    cta: {
      label: 'See Our Impact & Updates',
      url: `${brand.siteUrl}/news`,
    },
    outroNote: `With heartfelt gratitude — ${brand.slogan}!`,
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  const admin = buildBrandedEmail({
    preheader: `New ${params.amountDisplay} donation received for ${params.campaignTitle}.`,
    badge: 'Donation Received',
    heading: `${params.amountDisplay} donated to ${params.campaignTitle}`,
    introParagraphs: [
      'A verified donation has been recorded and automatically credited to the campaign progress tracker.',
    ],
    fields: [
      { label: 'Reference', value: params.reference },
      { label: 'Donor Name', value: params.donorName },
      ...(params.donorEmail ? [{ label: 'Donor Email', value: params.donorEmail }] : []),
      { label: 'Campaign / Fund', value: params.campaignTitle },
      { label: 'Amount', value: params.amountDisplay },
      { label: 'Method', value: params.paymentMethod },
      ...(params.donorMessage ? [{ label: 'Donor Note', value: params.donorMessage }] : []),
    ],
    cta: {
      label: 'View Donation in Admin Panel',
      url: params.adminDonationUrl,
    },
    siteUrl: brand.siteUrl,
    siteSettings: params.siteSettings,
  })

  return { submitter, admin }
}
