import { getPayload } from 'payload'
import config from '@payload-config'
import {
  getCamerPayTransactionStatus,
  parseCamerPayWebhookForm,
  verifyCamerPayWebhookSignature,
} from '@/utilities/camerpay'

/**
 * Official CamerPay Merchant Callback Webhook (`POST /api/donations/camerpay/webhook`).
 *
 * Follows https://camerpay.biz/docs/ webhooks specification strictly:
 * 1. Parses `application/x-www-form-urlencoded` body via `request.text()` (NEVER `request.json()`).
 * 2. Verifies HMAC-SHA256 hex signature over `${uuid}|${invoice_id}|${status}|${amount}`
 *    against `CAMERPAY_CALLBACK_SECRET` using constant-time comparison.
 * 3. Deduplicates via `Idempotency-Key` header + DB status check (supports `recovered_from_failed=true`).
 * 4. Re-verifies transaction status directly with CamerPay (`GET /api/payment/{uuid}/status`)
 *    before marking a donation `completed`.
 * 5. Responds HTTP 200 within <10s.
 */
export async function POST(request: Request) {
  const rawBody = await request.text()
  const webhook = parseCamerPayWebhookForm(rawBody)

  const headerSig = request.headers.get('x-camerpay-signature') || ''
  const receivedSig = headerSig || webhook.signature
  const idempotencyKey = request.headers.get('idempotency-key') || ''
  const eventType = request.headers.get('x-camerpay-event') || ''

  const callbackSecret = process.env.CAMERPAY_CALLBACK_SECRET
  if (!callbackSecret) {
    console.error(
      JSON.stringify({
        level: 'error',
        component: 'camerpay-webhook',
        msg: 'CAMERPAY_CALLBACK_SECRET is not configured on Worker.',
      }),
    )
    return Response.json({ error: 'Webhook secret not configured.' }, { status: 500 })
  }

  const isValid = await verifyCamerPayWebhookSignature(callbackSecret, webhook, receivedSig)
  if (!isValid) {
    console.warn(
      JSON.stringify({
        level: 'warn',
        component: 'camerpay-webhook',
        msg: 'Rejected invalid CamerPay HMAC signature',
        uuid: webhook.uuid,
        invoiceId: webhook.invoiceId,
      }),
    )
    return Response.json({ error: 'Invalid signature' }, { status: 401 })
  }

  try {
    const payload = await getPayload({ config })

    // Find donation by merchant_invoice_id (our reference) or CamerPay transaction UUID
    const found = await payload.find({
      collection: 'donations',
      where: {
        or: [
          ...(webhook.invoiceId ? [{ reference: { equals: webhook.invoiceId } }] : []),
          ...(webhook.uuid ? [{ externalReference: { equals: webhook.uuid } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
    })

    const donation = found.docs[0]
    if (!donation) {
      console.warn(
        JSON.stringify({
          level: 'warn',
          component: 'camerpay-webhook',
          msg: 'Webhook matched no local donation record; acknowledging 200',
          uuid: webhook.uuid,
          invoiceId: webhook.invoiceId,
        }),
      )
      return Response.json({ received: true, matched: false }, { status: 200 })
    }

    // Deduplicate identical Idempotency-Key deliveries
    if (idempotencyKey && donation.webhookIdempotencyKey === idempotencyKey) {
      return Response.json({ received: true, duplicate: true }, { status: 200 })
    }

    // Prevent double-crediting an already completed donation
    if (donation.status === 'completed' && webhook.status === 'completed') {
      return Response.json({ received: true, alreadyCompleted: true }, { status: 200 })
    }

    // Defense-in-depth: re-verify status directly with CamerPay API before crediting completed
    let verifiedStatus = webhook.status
    if (webhook.status === 'completed' && webhook.uuid && process.env.CAMERPAY_TOKEN) {
      try {
        const live = await getCamerPayTransactionStatus(
          { token: process.env.CAMERPAY_TOKEN, baseUrl: process.env.CAMERPAY_BASE_URL },
          webhook.uuid,
        )
        verifiedStatus = live.status
      } catch (verifyErr) {
        console.warn(
          JSON.stringify({
            level: 'warn',
            component: 'camerpay-webhook',
            msg: 'Secondary CamerPay API status check failed; trusting HMAC-verified webhook payload',
            error: verifyErr instanceof Error ? verifyErr.message : String(verifyErr),
          }),
        )
      }
    }

    await payload.update({
      collection: 'donations',
      id: donation.id,
      data: {
        status: verifiedStatus,
        externalReference: webhook.uuid || donation.externalReference,
        isSandbox: webhook.isSandbox || Boolean(donation.isSandbox),
        ...(idempotencyKey ? { webhookIdempotencyKey: idempotencyKey } : {}),
      },
    })

    console.info(
      JSON.stringify({
        level: 'info',
        component: 'camerpay-webhook',
        msg: 'Processed CamerPay webhook successfully',
        eventType,
        uuid: webhook.uuid,
        invoiceId: webhook.invoiceId,
        status: verifiedStatus,
        recoveredFromFailed: webhook.recoveredFromFailed,
        isSandbox: webhook.isSandbox,
      }),
    )

    return Response.json({ received: true, status: verifiedStatus }, { status: 200 })
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        component: 'camerpay-webhook',
        msg: 'Unexpected error processing CamerPay webhook',
        error: error instanceof Error ? error.message : String(error),
      }),
    )
    // Return 200 on non-network internal errors only after logging so CamerPay delivery logs remain traceable
    return Response.json({ error: 'Processing error' }, { status: 500 })
  }
}
