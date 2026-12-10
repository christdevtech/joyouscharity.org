import { getPayload } from 'payload'
import config from '@payload-config'
import {
  buildDualFormEmails,
  resolveAdminRecipients,
  resolveEmailBrand,
  resolveEmailSender,
} from '@/utilities/emailTemplates'
import { verifyTurnstileToken } from '@/utilities/turnstile'

/**
 * Direct Contact Form endpoint (`POST /api/contact`).
 * Dispatches dual branded HTML + plain-text emails via Cloudflare Email Service
 * (Confirmation to Submitter + Executive Alert with Reply-To to Admin).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      firstName?: string
      lastName?: string
      email?: string
      phone?: string
      subject?: string
      message?: string
      honeypot?: string
      turnstileToken?: string
    }

    if (body.honeypot && body.honeypot.trim().length > 0) {
      return Response.json({ success: true }, { status: 200 })
    }

    const turnstile = await verifyTurnstileToken(
      body.turnstileToken,
      request.headers.get('cf-connecting-ip'),
    )
    if (!turnstile.success) {
      return Response.json({ error: turnstile.error || 'Bot check failed.' }, { status: 400 })
    }

    const firstName = (body.firstName || '').trim()
    const lastName = (body.lastName || '').trim()
    const email = (body.email || '').trim()
    const phone = (body.phone || '').trim()
    const subject = (body.subject || 'General Inquiry').trim()
    const message = (body.message || '').trim()

    if (!firstName || !email || !message) {
      return Response.json(
        { error: 'Please provide your first name, email address, and message.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })
    const siteSettings = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://joyouscharity.org').replace(
      /\/$/,
      '',
    )
    const brand = resolveEmailBrand(siteSettings, siteUrl)
    const from = resolveEmailSender(siteSettings)
    const fullName = [firstName, lastName].filter(Boolean).join(' ')

    // Also persist to Contact Form in form-submissions if a Contact form exists
    let adminLink = `${siteUrl}/admin/collections/form-submissions`
    const existingForm = await payload
      .find({ collection: 'forms', where: { title: { like: 'Contact' } }, limit: 1 })
      .catch((): { docs: { id: number }[] } => ({ docs: [] }))

    if (existingForm.docs[0]) {
      const saved = await payload.create({
        collection: 'form-submissions',
        data: {
          form: existingForm.docs[0].id,
          submissionData: [
            { field: 'name', value: fullName },
            { field: 'email', value: email },
            ...(phone ? [{ field: 'phone', value: phone }] : []),
            { field: 'subject', value: subject },
            { field: 'message', value: message },
          ],
        },
        context: { skipEmail: true }, // Dual emails dispatched directly below
      })
      adminLink = `${siteUrl}/admin/collections/form-submissions/${saved.id}`
    }

    const emails = buildDualFormEmails({
      formTitle: `Contact — ${subject}`,
      submitterName: fullName,
      submitterEmail: email,
      fields: [
        { label: 'Name', value: fullName },
        { label: 'Email', value: email },
        ...(phone ? [{ label: 'Phone / WhatsApp', value: phone }] : []),
        { label: 'Topic', value: subject },
        { label: 'Message', value: message },
      ],
      adminSubmissionUrl: adminLink,
      siteUrl,
      siteSettings,
    })

    const targetAdmins = resolveAdminRecipients(siteSettings)

    // 1. Submitter Confirmation Email
    await payload.sendEmail({
      from,
      replyTo: { address: brand.email, name: brand.orgName },
      to: email,
      subject: `Thank you for contacting ${brand.orgName}`,
      html: emails.submitter.html,
      text: emails.submitter.text,
    })

    // 2. Admin Notification Email with Reply-To
    await payload.sendEmail({
      from,
      to: targetAdmins,
      replyTo: { address: email, name: fullName },
      subject: `[Contact] ${subject} — from ${fullName}`,
      html: emails.admin.html,
      text: emails.admin.text,
    })

    return Response.json({ success: true }, { status: 201 })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to send message right now.' },
      { status: 500 },
    )
  }
}
