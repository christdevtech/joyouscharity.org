import { describe, expect, it } from 'vitest'
import {
  computeCamerPaySignature,
  parseCamerPayError,
  parseCamerPayWebhookForm,
  verifyCamerPayWebhookSignature,
} from '@/utilities/camerpay'

describe('CamerPay (camerpay.biz) client & HMAC verification', () => {
  it('matches official CamerPay HMAC-SHA256 test vector verbatim', async () => {
    const secret = 'test_secret_key_123'
    const fields = {
      uuid: '5add2319-f71b-4f2d-a4f4-97fe0d11c1d4',
      invoiceId: 'FACT-001',
      status: 'completed' as const,
      amountRaw: '10000.00',
    }

    const sig = await computeCamerPaySignature(secret, fields)
    expect(sig).toBe('feab3068de64a00e07ecddc6990570a621eb3d725f9efb728b6a9ca2e455bc37')

    const valid = await verifyCamerPayWebhookSignature(
      secret,
      fields,
      'feab3068de64a00e07ecddc6990570a621eb3d725f9efb728b6a9ca2e455bc37',
    )
    expect(valid).toBe(true)

    const invalid = await verifyCamerPayWebhookSignature(secret, fields, '0000deadbeef')
    expect(invalid).toBe(false)
  })

  it('parses application/x-www-form-urlencoded callback payloads with optional fields', () => {
    const raw =
      'uuid=5add2319-f71b-4f2d-a4f4-97fe0d11c1d4&invoice_id=JCO-DON-ABC123&status=completed&amount=10000.00&signature=feab3068&is_sandbox=true&recovered_from_failed=true&customer_fee=300.00&amount_charged=10300.00'

    const parsed = parseCamerPayWebhookForm(raw)
    expect(parsed.uuid).toBe('5add2319-f71b-4f2d-a4f4-97fe0d11c1d4')
    expect(parsed.invoiceId).toBe('JCO-DON-ABC123')
    expect(parsed.status).toBe('completed')
    expect(parsed.amountRaw).toBe('10000.00')
    expect(parsed.amountXaf).toBe(10000)
    expect(parsed.isSandbox).toBe(true)
    expect(parsed.recoveredFromFailed).toBe(true)
    expect(parsed.customerFee).toBe('300.00')
    expect(parsed.amountCharged).toBe('10300.00')
  })

  it('handles all 4 CamerPay HTTP error families cleanly', () => {
    expect(parseCamerPayError(401, { message: 'Unauthenticated.' })).toBe('Unauthenticated.')
    expect(
      parseCamerPayError(422, { success: false, errors: { amount: ['Amount must be at least 350.'] } }),
    ).toBe('Amount must be at least 350.')
    expect(
      parseCamerPayError(402, { success: false, error: 'kyc_tier_volume_exceeded', message: 'Monthly limit reached' }),
    ).toBe('Monthly limit reached')
    expect(
      parseCamerPayError(422, { success: false, message: 'Only XAF is supported', failure_code: 'CURRENCY_NOT_SUPPORTED' }),
    ).toBe('Only XAF is supported (CURRENCY_NOT_SUPPORTED)')
  })
})
