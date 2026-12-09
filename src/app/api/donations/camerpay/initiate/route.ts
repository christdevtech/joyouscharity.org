import { getPayload } from 'payload'
import config from '@payload-config'
import { initiateCamerPayPayment, type CamerPayMethod } from '@/utilities/camerpay'
import { verifyTurnstileToken } from '@/utilities/turnstile'

const METHOD_TO_DONATION_METHOD: Record<string, string> = {
  mtn_momo: 'camerpay-mtn',
  orange_money: 'camerpay-orange',
  stripe: 'camerpay-stripe',
  paypal: 'camerpay-paypal',
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      campaignId?: number | string
      donorName?: string
      donorEmail?: string
      donorPhone?: string
      amount?: number
      currency?: 'USD' | 'XAF'
      paymentMethod?: CamerPayMethod
      isAnonymous?: boolean
      donorMessage?: string
      turnstileToken?: string
    }

    // 1. Bot verification
    const ip = request.headers.get('cf-connecting-ip')
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip)
    if (!turnstile.success) {
      return Response.json({ error: turnstile.error || 'Bot check failed.' }, { status: 400 })
    }

    const donorName = (body.donorName || '').trim() || (body.isAnonymous ? 'Anonymous Supporter' : '')
    if (!donorName) {
      return Response.json({ error: 'Please provide your name (or choose Anonymous).' }, { status: 400 })
    }

    const rawAmount = Number(body.amount)
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return Response.json({ error: 'Please enter a valid donation amount.' }, { status: 400 })
    }

    const payload = await getPayload({ config })
    const donationSettings = await payload.findGlobal({ slug: 'donation-settings', depth: 0 })

    const camerpaySettings = donationSettings?.camerpay
    if (camerpaySettings && camerpaySettings.enabled === false) {
      return Response.json(
        { error: 'Online CamerPay checkout is currently paused. Please use another donation channel.' },
        { status: 503 },
      )
    }

    const rate = Number(camerpaySettings?.usdToXafRate || 615)
    const currency: 'USD' | 'XAF' = body.currency === 'XAF' ? 'XAF' : 'USD'
    const amountXaf = currency === 'XAF' ? Math.round(rawAmount) : Math.round(rawAmount * rate)
    const amountUsd =
      currency === 'USD'
        ? Math.round(rawAmount * 100) / 100
        : Math.round((rawAmount / rate) * 100) / 100

    const minXaf = Number(camerpaySettings?.minimumAmountXaf || 350)
    if (amountXaf < minXaf) {
      return Response.json(
        { error: `Minimum online donation is ${minXaf.toLocaleString()} XAF (~$${(minXaf / rate).toFixed(2)} USD).` },
        { status: 400 },
      )
    }

    // Resolve optional campaign ID cleanly
    let validCampaignId: number | undefined
    if (body.campaignId) {
      const parsedId = Number(body.campaignId)
      if (Number.isFinite(parsedId)) {
        const found = await payload
          .findByID({ collection: 'programs', id: parsedId, depth: 0 })
          .catch((): null => null)
        if (found) validCampaignId = found.id
      }
    }

    // Generate unique donation reference (never reused on retries per CamerPay idempotency guide)
    const uniqueSuffix = crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()
    const reference = `JCO-DON-${uniqueSuffix}`

    const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || new URL(request.url).origin).replace(
      /\/$/,
      '',
    )

    // Create pending ledger record first
    const donationDoc = await payload.create({
      collection: 'donations',
      data: {
        reference,
        ...(validCampaignId ? { campaign: validCampaignId } : {}),
        donorName,
        ...(body.donorEmail ? { donorEmail: body.donorEmail.trim() } : {}),
        ...(body.donorPhone ? { donorPhone: body.donorPhone.trim() } : {}),
        amountUsd,
        amountXaf,
        currency,
        paymentMethod: (body.paymentMethod
          ? METHOD_TO_DONATION_METHOD[body.paymentMethod] || 'camerpay-hosted'
          : 'camerpay-hosted') as
          | 'camerpay-hosted'
          | 'camerpay-mtn'
          | 'camerpay-orange'
          | 'camerpay-stripe'
          | 'camerpay-paypal',
        status: 'pending',
        isAnonymous: Boolean(body.isAnonymous),
        ...(body.donorMessage ? { donorMessage: body.donorMessage.trim().slice(0, 600) } : {}),
        isSandbox: camerpaySettings?.mode === 'sandbox',
      },
    })

    // Initiate CamerPay Hosted Checkout (POST https://camerpay.biz/api/payment/initiate)
    try {
      const initiated = await initiateCamerPayPayment(
        {
          token: process.env.CAMERPAY_TOKEN,
          baseUrl: process.env.CAMERPAY_BASE_URL,
        },
        {
          amountXaf,
          merchantInvoiceId: reference,
          merchantCallbackUrl: `${siteUrl}/api/donations/camerpay/webhook`,
          merchantReturnUrl: `${siteUrl}/donate/thank-you?ref=${encodeURIComponent(reference)}`,
          paymentMethod: body.paymentMethod,
          customerName: donorName,
          customerEmail: body.donorEmail?.trim() || undefined,
          customerPhone: body.donorPhone?.trim() || undefined,
          idempotencyKey: reference,
          source: 'joyouscharity_web',
          ...(camerpaySettings?.absorbMomoFees ? { momoCustomerFees: false } : {}),
        },
      )

      await payload.update({
        collection: 'donations',
        id: donationDoc.id,
        data: {
          externalReference: initiated.transaction_uuid,
          status: initiated.status === 'processing' ? 'processing' : 'pending',
        },
        context: { skipDonationSync: true },
      })

      return Response.json(
        {
          success: true,
          reference,
          transactionUuid: initiated.transaction_uuid,
          payUrl: initiated.pay_url,
          amountXaf,
          amountUsd,
        },
        { status: 201 },
      )
    } catch (gatewayErr) {
      await payload.update({
        collection: 'donations',
        id: donationDoc.id,
        data: { status: 'failed' },
        context: { skipDonationSync: true },
      })

      return Response.json(
        {
          error:
            gatewayErr instanceof Error
              ? gatewayErr.message
              : 'Unable to reach CamerPay right now. Please try again or use another channel.',
        },
        { status: 502 },
      )
    }
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Invalid donation request.' },
      { status: 400 },
    )
  }
}
