/**
 * Branded responsive HTML + Plain-Text Email Template Engine for Joyous Charity.
 *
 * Uses table-based inline-styled markup for maximum compatibility across Gmail,
 * Outlook, Apple Mail, Yahoo, and mobile clients, paired with a clean plain-text
 * version (required for Cloudflare Email Service deliverability).
 */

export interface EmailFieldItem {
  label: string
  value: string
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
}

export interface RenderedEmail {
  html: string
  text: string
}

const BRAND = {
  orgName: 'Joyous Charity Organization',
  slogan: "Let's Smile Together",
  motto: 'Love · Transformation · Greatness',
  regNo: 'Registration No: N°442/G. 37/C84/VOL I/SAAJP',
  address: 'Malingo Street, Molyko-Buea, Cameroon',
  phone: '+(237) 674 928 982',
  whatsappUrl: 'https://wa.me/237674928982',
  email: 'info@joyouscharity.org',
  merlot: '#A20019',
  merlotDark: '#7A0013',
  green: '#0E7C4B',
  gold: '#D99B26',
  ivory: '#FAF8F5',
  ink: '#18141A',
  muted: '#57525E',
  border: '#E9E2DC',
} as const

export const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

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

export function buildBrandedEmail(opts: BrandedEmailOptions): RenderedEmail {
  const siteUrl = (opts.siteUrl || process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(
    /\/$/,
    '',
  )
  const logoUrl = opts.logoUrl || `${siteUrl}/images/joyous-charity-logo.png`

  const fieldsHtml =
    opts.fields && opts.fields.length > 0
      ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border:1px solid ${BRAND.border};border-radius:10px;overflow:hidden;border-collapse:separate;">
        ${opts.fields
          .map(
            (f, idx) => `
          <tr style="background:${idx % 2 === 0 ? '#FFFFFF' : BRAND.ivory};">
            <td style="padding:12px 16px;width:36%;font-size:13px;font-weight:700;color:${BRAND.ink};border-bottom:${idx === opts.fields!.length - 1 ? 'none' : `1px solid ${BRAND.border}`};vertical-align:top;">
              ${escapeHtml(f.label)}
            </td>
            <td style="padding:12px 16px;font-size:14px;color:${BRAND.muted};border-bottom:${idx === opts.fields!.length - 1 ? 'none' : `1px solid ${BRAND.border}`};vertical-align:top;white-space:pre-line;">
              ${escapeHtml(f.value || '—')}
            </td>
          </tr>`,
          )
          .join('')}
      </table>`
      : ''

  const highlightHtml = opts.highlightBox
    ? `
      <div style="margin:22px 0;padding:16px 18px;background:#ECFDF5;border-left:4px solid ${BRAND.green};border-radius:8px;">
        <div style="font-size:13px;font-weight:700;color:${BRAND.green};text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">
          ${escapeHtml(opts.highlightBox.title)}
        </div>
        <div style="font-size:14px;line-height:1.6;color:${BRAND.ink};white-space:pre-line;">
          ${escapeHtml(opts.highlightBox.body)}
        </div>
      </div>`
    : ''

  const ctaHtml = opts.cta
    ? `
      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:26px 0 8px 0;">
        <tr>
          <td style="border-radius:999px;background:${BRAND.merlot};">
            <a href="${escapeHtml(opts.cta.url)}" target="_blank" style="display:inline-block;padding:13px 28px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:999px;">
              ${escapeHtml(opts.cta.label)} →
            </a>
          </td>
        </tr>
      </table>`
    : ''

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.ivory};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${BRAND.ink};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(opts.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BRAND.ivory};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(24,20,26,0.08);border:1px solid ${BRAND.border};">
          <!-- Brand Header -->
          <tr>
            <td style="background:linear-gradient(135deg,${BRAND.merlot} 0%,${BRAND.merlotDark} 100%);padding:26px 32px;text-align:left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="64" valign="middle" style="padding-right:16px;">
                    <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(BRAND.orgName)}" width="56" height="56" style="display:block;width:56px;height:56px;border-radius:50%;border:2px solid rgba(253,230,138,0.55);background:#FFFFFF;" />
                  </td>
                  <td valign="middle">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#FDE68A;margin-bottom:4px;">
                      ${escapeHtml(BRAND.slogan)}
                    </div>
                    <div style="font-size:21px;font-weight:800;color:#FFFFFF;letter-spacing:-0.01em;line-height:1.2;">
                      ${escapeHtml(BRAND.orgName)}
                    </div>
                    <div style="margin-top:8px;height:3px;width:52px;background:${BRAND.green};border-radius:999px;"></div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px;">
              ${
                opts.badge
                  ? `<div style="display:inline-block;padding:5px 12px;border-radius:999px;background:#FDF2F4;color:${BRAND.merlot};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:14px;">${escapeHtml(opts.badge)}</div>`
                  : ''
              }
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.3;font-weight:800;color:${BRAND.ink};">
                ${escapeHtml(opts.heading)}
              </h1>
              ${
                opts.greeting
                  ? `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:${BRAND.ink};font-weight:600;">${escapeHtml(opts.greeting)}</p>`
                  : ''
              }
              ${opts.introParagraphs
                .map(
                  (p) =>
                    `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:${BRAND.muted};">${escapeHtml(p)}</p>`,
                )
                .join('')}
              ${fieldsHtml}
              ${highlightHtml}
              ${ctaHtml}
              ${
                opts.outroNote
                  ? `<p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:${BRAND.muted};">${escapeHtml(opts.outroNote)}</p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#18141A;padding:24px 32px;color:#D6D0D8;font-size:12px;line-height:1.65;">
              <div style="font-weight:700;color:#FFFFFF;font-size:13px;margin-bottom:4px;">
                ${escapeHtml(BRAND.orgName)} — ${escapeHtml(BRAND.motto)}
              </div>
              <div>${escapeHtml(BRAND.address)}</div>
              <div>
                Phone / WhatsApp: <a href="${BRAND.whatsappUrl}" style="color:#86EFAC;text-decoration:none;">${escapeHtml(BRAND.phone)}</a>
                &nbsp;·&nbsp;
                Email: <a href="mailto:${BRAND.email}" style="color:#FDE68A;text-decoration:none;">${escapeHtml(BRAND.email)}</a>
              </div>
              <div style="margin-top:8px;color:#9C94A1;font-size:11px;">
                ${escapeHtml(BRAND.regNo)} · <a href="${escapeHtml(siteUrl)}" style="color:#D6D0D8;text-decoration:underline;">${escapeHtml(siteUrl)}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const textParts: string[] = [
    `${BRAND.orgName} — ${BRAND.slogan}`,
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
      textParts.push(`- ${f.label}: ${f.value || '—'}`)
    }
    textParts.push('')
  }

  if (opts.highlightBox) {
    textParts.push(`${opts.highlightBox.title.toUpperCase()}:`)
    textParts.push(opts.highlightBox.body)
    textParts.push('')
  }

  if (opts.cta) {
    textParts.push(`${opts.cta.label}: ${opts.cta.url}`)
    textParts.push('')
  }

  if (opts.outroNote) {
    textParts.push(opts.outroNote)
    textParts.push('')
  }

  textParts.push('-'.repeat(48))
  textParts.push(`${BRAND.orgName} (${BRAND.motto})`)
  textParts.push(BRAND.address)
  textParts.push(`Phone / WhatsApp: ${BRAND.phone} | Email: ${BRAND.email}`)
  textParts.push(`${BRAND.regNo} | ${siteUrl}`)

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
}) {
  const submitter = buildBrandedEmail({
    preheader: `Thank you for contacting ${BRAND.orgName}. We have received your submission.`,
    badge: 'Confirmation Received',
    heading: `Thank you for reaching out`,
    greeting: params.submitterName ? `Dear ${params.submitterName},` : 'Hello,',
    introParagraphs: [
      params.confirmationMessage ||
        `We have received your "${params.formTitle}" submission. Our team in Buea reviews every message carefully and will respond to you as soon as possible.`,
    ],
    fields: params.fields,
    highlightBox: {
      title: 'Need an urgent response?',
      body: `You can also reach our team directly on WhatsApp or phone at ${BRAND.phone}, or reply to ${BRAND.email}.`,
    },
    cta: {
      label: 'Explore Our Programs',
      url: `${(params.siteUrl || 'https://joyouscharity.org').replace(/\/$/, '')}/programs`,
    },
    outroNote: 'With gratitude, The Joyous Charity Organization Team',
    siteUrl: params.siteUrl,
  })

  const admin = buildBrandedEmail({
    preheader: `New "${params.formTitle}" submission received on joyouscharity.org.`,
    badge: `New ${params.formTitle}`,
    heading: `New Website Form Submission`,
    introParagraphs: [
      `A visitor has just submitted the "${params.formTitle}" form on the Joyous Charity website. Hit Reply in your email client to respond directly to the sender.`,
    ],
    fields: [
      { label: 'Form', value: params.formTitle },
      ...(params.submitterEmail ? [{ label: 'Sender Email', value: params.submitterEmail }] : []),
      { label: 'Submitted At (UTC)', value: new Date().toISOString().replace('T', ' ').slice(0, 19) },
      ...params.fields,
    ],
    cta: {
      label: 'Open Submission in Admin Panel',
      url: params.adminSubmissionUrl,
    },
    siteUrl: params.siteUrl,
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
}) {
  const submitter = buildBrandedEmail({
    preheader: `We received your Joyous Charity volunteer application (#${params.applicationId}).`,
    badge: 'Volunteer Application Received',
    heading: 'Welcome — Your Application Has Been Received!',
    greeting: `Dear ${params.applicantName},`,
    introParagraphs: [
      'Thank you for stepping forward to volunteer with Joyous Charity Organization. People like you make our work with orphans, youths, widows, and persons with disabilities possible.',
      'Our Volunteer Coordination team has received your application and uploaded documents. We will review your profile and follow up with you shortly.',
    ],
    fields: [
      { label: 'Reference ID', value: `JCO-VOL-${params.applicationId}` },
      { label: 'Volunteer Area', value: params.volunteerArea },
      { label: 'Country', value: params.country },
      { label: 'Phone', value: params.phone },
      { label: 'Documents Received', value: [params.hasPhoto ? 'Photo' : null, params.hasCV ? 'CV / Resume' : null].filter(Boolean).join(', ') || 'None uploaded' },
    ],
    highlightBox: {
      title: 'What Happens Next?',
      body: '1. Our team reviews your application and area of expertise.\n2. We contact you via email or WhatsApp for a brief onboarding conversation.\n3. You join our volunteer network and upcoming outreach initiatives.',
    },
    cta: {
      label: 'See Our Ongoing Programs',
      url: `${(params.siteUrl || 'https://joyouscharity.org').replace(/\/$/, '')}/programs`,
    },
    outroNote: "Let's Smile Together — Joyous Charity Organization",
    siteUrl: params.siteUrl,
  })

  const admin = buildBrandedEmail({
    preheader: `New Volunteer Application from ${params.applicantName} (${params.volunteerArea}).`,
    badge: 'New Volunteer Application',
    heading: `${params.applicantName} applied to volunteer`,
    introParagraphs: [
      `A new volunteer application has been submitted on the website. Uploaded Photo/CV files are stored securely in the private bucket and can be accessed from the Payload Admin Panel below.`,
    ],
    fields: [
      { label: 'Reference ID', value: `JCO-VOL-${params.applicationId}` },
      { label: 'Full Name', value: params.applicantName },
      { label: 'Email', value: params.applicantEmail },
      { label: 'Phone', value: params.phone },
      { label: 'Country', value: params.country },
      { label: 'Volunteer Area', value: params.volunteerArea },
      ...(params.qualification ? [{ label: 'Qualification', value: params.qualification }] : []),
      { label: 'Attachments (Private R2)', value: [params.hasPhoto ? 'Applicant Photo' : null, params.hasCV ? 'CV / Resume' : null].filter(Boolean).join(', ') || 'None' },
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
    siteUrl: params.siteUrl,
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
}) {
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
      body: `${BRAND.orgName} is a legally registered NGO in Cameroon (${BRAND.regNo}). Keep this email for your giving records.`,
    },
    cta: {
      label: 'See Our Impact & Updates',
      url: `${(params.siteUrl || 'https://joyouscharity.org').replace(/\/$/, '')}/news`,
    },
    outroNote: "With heartfelt gratitude — Let's Smile Together!",
    siteUrl: params.siteUrl,
  })

  const admin = buildBrandedEmail({
    preheader: `New ${params.amountDisplay} donation received for ${params.campaignTitle}.`,
    badge: 'Donation Received',
    heading: `${params.amountDisplay} donated to ${params.campaignTitle}`,
    introParagraphs: [
      `A verified donation has been recorded and automatically credited to the campaign progress tracker.`,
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
    siteUrl: params.siteUrl,
  })

  return { submitter, admin }
}

