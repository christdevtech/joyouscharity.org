import { getPayload } from 'payload'
import config from '@payload-config'
import { verifyTurnstileToken } from '@/utilities/turnstile'

/**
 * Hardened Public Form Submission Endpoint (`POST /api/forms/submit`).
 * Adds honeypot + Cloudflare Turnstile verification in front of Payload's
 * `form-submissions` collection (whose afterChange hook sends the dual branded
 * Submitter Confirmation + Admin Notification emails via Cloudflare Email Service).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      formId?: number | string
      submissionData?: { field: string; value: string }[]
      turnstileToken?: string
      honeypot?: string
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

    const formId = Number(body.formId)
    if (!Number.isFinite(formId) || !Array.isArray(body.submissionData) || body.submissionData.length === 0) {
      return Response.json({ error: 'Invalid form submission data.' }, { status: 400 })
    }

    const payload = await getPayload({ config })
    const created = await payload.create({
      collection: 'form-submissions',
      data: {
        form: formId,
        submissionData: body.submissionData.map((row) => ({
          field: String(row.field).slice(0, 100),
          value: String(row.value ?? '').slice(0, 4000),
        })),
      },
    })

    return Response.json({ success: true, id: created.id }, { status: 201 })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to submit form right now.' },
      { status: 500 },
    )
  }
}
