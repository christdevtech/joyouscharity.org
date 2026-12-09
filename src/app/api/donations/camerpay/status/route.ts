import { getPayload } from 'payload'
import config from '@payload-config'
import { getCamerPayTransactionStatus } from '@/utilities/camerpay'

/**
 * Verifies live CamerPay status for a donation reference (`GET /api/donations/camerpay/status?ref=...`).
 * Used by the `/donate/thank-you` page upon return from CamerPay hosted checkout.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const ref = (searchParams.get('ref') || '').trim()

  if (!ref || !ref.startsWith('JCO-DON-')) {
    return Response.json({ error: 'Missing or invalid donation reference.' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'donations',
      where: { reference: { equals: ref } },
      limit: 1,
      depth: 1,
    })

    const donation = found.docs[0]
    if (!donation) {
      return Response.json({ error: 'Donation not found.' }, { status: 404 })
    }

    let currentStatus = donation.status

    // Live server-side re-check against CamerPay when still pending/processing
    if (
      (currentStatus === 'pending' || currentStatus === 'processing') &&
      donation.externalReference &&
      process.env.CAMERPAY_TOKEN
    ) {
      try {
        const live = await getCamerPayTransactionStatus(
          { token: process.env.CAMERPAY_TOKEN, baseUrl: process.env.CAMERPAY_BASE_URL },
          donation.externalReference,
        )

        if (live.status && live.status !== currentStatus) {
          await payload.update({
            collection: 'donations',
            id: donation.id,
            data: {
              status: live.status,
              isSandbox: live.isSandbox,
            },
          })
          currentStatus = live.status
        }
      } catch (err) {
        payload.logger.warn(
          `CamerPay live status check skipped for ${ref}: ${err instanceof Error ? err.message : String(err)}`,
        )
      }
    }

    const campaignTitle =
      typeof donation.campaign === 'object' && donation.campaign !== null
        ? donation.campaign.title
        : 'General Humanitarian Fund'

    // Return safe public receipt summary (never expose donor phone/email)
    return Response.json(
      {
        reference: donation.reference,
        status: currentStatus,
        amountUsd: donation.amountUsd,
        amountXaf: donation.amountXaf,
        currency: donation.currency,
        campaignTitle,
        isSandbox: Boolean(donation.isSandbox),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to verify donation status.' },
      { status: 500 },
    )
  }
}
