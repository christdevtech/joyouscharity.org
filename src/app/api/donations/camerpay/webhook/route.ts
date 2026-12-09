import { getPayload } from 'payload'
import config from '@payload-config'
import type { Donation, Program } from '@/payload-types'
import {
  getCamerPayTransactionStatus,
  parseCamerPayWebhookForm,
  verifyCamerPayWebhookSignature,
  type CamerPayWebhookPayload,
} from '@/utilities/camerpay'

const METHOD_MAP: Record<string, Donation['paymentMethod']> = {
  mtn_momo: 'camerpay-mtn',
  mtn: 'camerpay-mtn',
  orange_money: 'camerpay-orange',
  orange: 'camerpay-orange',
  stripe: 'camerpay-stripe',
  card: 'camerpay-stripe',
  paypal: 'camerpay-paypal',
}

function mapPaymentMethod(raw?: string): Donation['paymentMethod'] {
  if (!raw) return 'camerpay-hosted'
  const normalized = raw.trim().toLowerCase()
  return METHOD_MAP[normalized] || 'camerpay-hosted'
}

/**
 * Match an incoming Direct Payment Link webhook to the exact CMS Program/Campaign
 * using its CamerPay Payment Link code, URL, invoice_id, or title.
 */
async function matchProgramForPaymentLink(
  payload: Awaited<ReturnType<typeof getPayload>>,
  webhook: CamerPayWebhookPayload,
): Promise<Program | null> {
  const programsRes = await payload.find({
    collection: 'programs',
    limit: 100,
    depth: 0,
  })
  const programs = programsRes.docs as Program[]

  const candidateTokens = [
    webhook.paymentLinkCode,
    webhook.paymentLinkId,
    webhook.invoiceId,
  ]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim().toLowerCase())

  // 1. Exact or substring match against each Program's camerpayPaymentLinkCode or URL
  for (const prog of programs) {
    const code = (prog.camerpayPaymentLinkCode || '').trim().toLowerCase()
    const url = (prog.camerpayPaymentLinkUrl || '').trim().toLowerCase()
    if (!code && !url) continue

    for (const token of candidateTokens) {
      if (code && (token === code || token.includes(code) || code.includes(token))) {
        return prog
      }
      if (url && token.length >= 4 && url.includes(token)) {
        return prog
      }
    }
  }

  // 2. Fallback: match by payment link title / description if CamerPay includes it
  const incomingTitle = (webhook.paymentLinkTitle || '').trim().toLowerCase()
  if (incomingTitle) {
    for (const prog of programs) {
      const progTitle = (prog.title || '').trim().toLowerCase()
      const progSlug = (prog.slug || '').trim().toLowerCase()
      if (
        (progTitle && (incomingTitle.includes(progTitle) || progTitle.includes(incomingTitle))) ||
        (progSlug && incomingTitle.includes(progSlug))
      ) {
        return prog
      }
    }
  }

  return null
}

/**
 * Official CamerPay Merchant Callback Webhook (`POST /api/donations/camerpay/webhook`).
 *
 * Supports BOTH:
 * - API-initiated checkouts (matches existing pending Donation by `reference` / `externalReference`), AND
 * - Direct per-campaign CamerPay Payment Links (auto-matches the linked Program campaign,
 *   creates a verified Donation ledger record, increments campaign raised/donor totals,
 *   and dispatches dual branded Donor Receipt + Admin Notification emails!).
 */
export async function POST(request: Request) {
  const rawBody = await request.text()
  const contentType = request.headers.get('content-type')
  const webhook = parseCamerPayWebhookForm(rawBody, contentType)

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

    // Optional secondary live status verification (disabled by default on Workers to avoid 520 latency)
    let verifiedStatus = webhook.status
    if (
      process.env.CAMERPAY_ENABLE_STATUS_RECHECK === 'true' &&
      webhook.status === 'completed' &&
      webhook.uuid &&
      process.env.CAMERPAY_TOKEN
    ) {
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

    // 1. Look up existing local donation record by invoice_id OR CamerPay transaction UUID
    const orClauses: Array<Record<string, unknown>> = []
    if (webhook.invoiceId) orClauses.push({ reference: { equals: webhook.invoiceId } })
    if (webhook.uuid) orClauses.push({ externalReference: { equals: webhook.uuid } })

    const found =
      orClauses.length > 0
        ? await payload.find({
            collection: 'donations',
            where: { or: orClauses },
            limit: 1,
            depth: 0,
          })
        : { docs: [] as Donation[] }

    const donation = found.docs[0] as Donation | undefined

    if (donation) {
      if (idempotencyKey && donation.webhookIdempotencyKey === idempotencyKey) {
        return Response.json({ received: true, duplicate: true }, { status: 200 })
      }
      if (donation.status === 'completed' && verifiedStatus === 'completed') {
        return Response.json({ received: true, alreadyCompleted: true }, { status: 200 })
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
          msg: 'Updated existing donation from CamerPay webhook',
          eventType,
          donationId: donation.id,
          uuid: webhook.uuid,
          invoiceId: webhook.invoiceId,
          status: verifiedStatus,
        }),
      )

      return Response.json({ received: true, matched: true, status: verifiedStatus }, { status: 200 })
    }

    // 2. Direct CamerPay Payment Link flow — no pre-existing pending Donation record yet.
    //    Only auto-create a ledger entry when the transaction is completed (or processing/failed with real uuid)
    //    and has a valid positive XAF amount.
    if (!webhook.uuid || webhook.amountXaf <= 0) {
      console.info(
        JSON.stringify({
          level: 'info',
          component: 'camerpay-webhook',
          msg: 'Webhook had no matching local donation and insufficient payload to auto-create',
          uuid: webhook.uuid,
          invoiceId: webhook.invoiceId,
          receivedKeys: webhook.receivedKeys,
        }),
      )
      return Response.json({ received: true, matched: false }, { status: 200 })
    }

    // Ignore synthetic diagnostic pings with all-zero UUID
    if (/^0+(-0+)*$/.test(webhook.uuid)) {
      return Response.json({ received: true, matched: false }, { status: 200 })
    }

    const donationSettings = await payload.findGlobal({ slug: 'donation-settings', depth: 0 })
    const usdToXafRate = Number(donationSettings?.camerpay?.usdToXafRate || 600)
    const amountXaf = Math.round(webhook.amountXaf)
    const amountUsd = Math.max(0.5, Math.round((amountXaf / usdToXafRate) * 100) / 100)

    const matchedProgram = await matchProgramForPaymentLink(payload, webhook)

    const safeRef =
      webhook.invoiceId && webhook.invoiceId.trim().length >= 3
        ? `${webhook.invoiceId.trim()}-${webhook.uuid.slice(0, 6).toUpperCase()}`
        : `CMP-${webhook.uuid.replace(/-/g, '').slice(0, 12).toUpperCase()}`

    const createdDonation = await payload.create({
      collection: 'donations',
      data: {
        reference: safeRef,
        externalReference: webhook.uuid,
        ...(matchedProgram ? { campaign: matchedProgram.id } : {}),
        donorName: webhook.customerName?.trim() || 'CamerPay Supporter',
        ...(webhook.customerEmail ? { donorEmail: webhook.customerEmail.trim() } : {}),
        ...(webhook.customerPhone ? { donorPhone: webhook.customerPhone.trim() } : {}),
        amountUsd,
        amountXaf,
        currency: 'XAF',
        paymentMethod: mapPaymentMethod(webhook.paymentMethod),
        status: verifiedStatus,
        isAnonymous: !webhook.customerName,
        ...(webhook.donorMessage ? { donorMessage: webhook.donorMessage.trim().slice(0, 600) } : {}),
        isSandbox: webhook.isSandbox,
        ...(idempotencyKey ? { webhookIdempotencyKey: idempotencyKey } : {}),
      },
    })

    console.info(
      JSON.stringify({
        level: 'info',
        component: 'camerpay-webhook',
        msg: 'Auto-created Donation from CamerPay Payment Link webhook',
        eventType,
        donationId: createdDonation.id,
        matchedProgramId: matchedProgram?.id ?? null,
        matchedProgramSlug: matchedProgram?.slug ?? 'general',
        uuid: webhook.uuid,
        invoiceId: webhook.invoiceId,
        amountXaf,
        amountUsd,
        status: verifiedStatus,
        receivedKeys: webhook.receivedKeys,
      }),
    )

    return Response.json(
      {
        received: true,
        matched: true,
        autoCreated: true,
        campaign: matchedProgram?.slug ?? 'general',
        status: verifiedStatus,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        component: 'camerpay-webhook',
        msg: 'Unexpected error processing CamerPay webhook',
        error: error instanceof Error ? error.message : String(error),
      }),
    )
    return Response.json({ error: 'Processing error' }, { status: 500 })
  }
}
