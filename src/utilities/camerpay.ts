/**
 * Official CamerPay (https://camerpay.biz/docs/) Payment Gateway Client
 * for Cloudflare Workers / Next.js 16.
 *
 * - Single API Base URL: https://camerpay.biz/api (Sandbox vs Live is controlled
 *   by the Bearer token generated in https://camerpay.biz/client/api).
 * - Hosted Checkout Flow: POST /api/payment/initiate -> returns `pay_url`
 *   (supports orange_money, mtn_momo, stripe [Visa/Mastercard], and paypal).
 * - Status Verification: GET /api/payment/{uuid}/status
 * - Webhook Callbacks: application/x-www-form-urlencoded + HMAC-SHA256 hex signature
 *   over `${uuid}|${invoice_id}|${status}|${amount}` using CAMERPAY_CALLBACK_SECRET.
 *
 * Worker Secrets (never stored in DB or Git):
 * - CAMERPAY_TOKEN            (Bearer Personal Access Token — sandbox or live)
 * - CAMERPAY_CALLBACK_SECRET  (Webhook HMAC-SHA256 signing secret)
 */

export type CamerPayMethod = 'orange_money' | 'mtn_momo' | 'stripe' | 'paypal'

export type CamerPayStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'refunded'

export interface CamerPayConfig {
  token?: string
  baseUrl?: string
}

const DEFAULT_BASE_URL = 'https://camerpay.biz/api/v1'

const getHeaders = (token: string): Record<string, string> => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
  Accept: 'application/json',
})

/**
 * Extract a human-readable error message across all 4 CamerPay HTTP error families:
 * A (401/403/404 message), B (422 errors), C (402/403 error+message), D (400/422/429 failure_code+message).
 */
export function parseCamerPayError(status: number, body: unknown): string {
  if (!body || typeof body !== 'object') {
    return `CamerPay request failed (HTTP ${status}).`
  }
  const b = body as {
    message?: string
    error?: string
    failure_code?: string
    errors?: Record<string, string[]>
  }

  if (b.errors && typeof b.errors === 'object') {
    const firstKey = Object.keys(b.errors)[0]
    const firstMsg = firstKey ? b.errors[firstKey]?.[0] : undefined
    if (firstMsg) return firstMsg
  }
  if (b.message) {
    return b.failure_code ? `${b.message} (${b.failure_code})` : b.message
  }
  if (b.error) return `CamerPay error: ${b.error}`
  return `CamerPay request failed (HTTP ${status}).`
}

export interface CamerPayInitiateParams {
  /** Integer amount in XAF (minimum 350 XAF if stripe/paypal or omitted; 100 XAF for MoMo/OM) */
  amountXaf: number
  /** Internal donation reference (max 100 chars) */
  merchantInvoiceId: string
  /** Public HTTPS webhook endpoint URL */
  merchantCallbackUrl: string
  /** Public HTTPS browser return URL after payment */
  merchantReturnUrl: string
  /** Omit to let donor choose among all enabled methods on CamerPay hosted checkout */
  paymentMethod?: CamerPayMethod
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  idempotencyKey?: string
  source?: string
  momoCustomerFees?: boolean
}

export interface CamerPayInitiateResponse {
  success: boolean
  transaction_uuid: string
  status: CamerPayStatus
  pay_url: string
  redirect_url?: string
  message?: string | null
  customer_fee?: string | number
  amount_charged?: string | number
}

/** Initiates a CamerPay Hosted Checkout transaction (`POST /api/payment/initiate`) */
export async function initiateCamerPayPayment(
  config: CamerPayConfig,
  params: CamerPayInitiateParams,
): Promise<CamerPayInitiateResponse> {
  const token = config.token || process.env.CAMERPAY_TOKEN
  if (!token) {
    throw new Error(
      'CamerPay API token is not configured yet. Add CAMERPAY_TOKEN as a Cloudflare Worker secret.',
    )
  }

  const baseUrl = (config.baseUrl || process.env.CAMERPAY_BASE_URL || DEFAULT_BASE_URL).replace(
    /\/$/,
    '',
  )

  const integerXaf = Math.round(params.amountXaf)
  const minRequired =
    !params.paymentMethod || params.paymentMethod === 'stripe' || params.paymentMethod === 'paypal'
      ? 350
      : 100

  if (integerXaf < minRequired) {
    throw new Error(`Minimum amount for this payment method is ${minRequired} XAF.`)
  }

  const payload: Record<string, unknown> = {
    amount: integerXaf,
    currency: 'XAF',
    merchant_invoice_id: params.merchantInvoiceId.slice(0, 100),
    merchant_callback_url: params.merchantCallbackUrl,
    merchant_return_url: params.merchantReturnUrl,
    source: (params.source || 'joyouscharity_web').slice(0, 40),
  }

  if (params.paymentMethod) payload.payment_method = params.paymentMethod
  if (params.customerName) payload.customer_name = params.customerName.slice(0, 255)
  if (params.customerEmail) payload.customer_email = params.customerEmail
  if (params.customerPhone) payload.customer_phone = params.customerPhone
  if (params.idempotencyKey) payload.idempotency_key = params.idempotencyKey.slice(0, 100)
  if (typeof params.momoCustomerFees === 'boolean') {
    payload.momo_customer_fees = params.momoCustomerFees
  }

  const res = await fetch(`${baseUrl}/payment/initiate`, {
    method: 'POST',
    headers: getHeaders(token),
    body: JSON.stringify(payload),
  })

  const body = (await res.json().catch((): null => null)) as CamerPayInitiateResponse | null
  if (!res.ok || !body?.success || !body.transaction_uuid || !body.pay_url) {
    throw new Error(parseCamerPayError(res.status, body))
  }

  return body
}

export interface NormalizedCamerPayStatus {
  uuid: string
  status: CamerPayStatus
  amountXaf: number
  currency: string
  paymentMethod?: string
  merchantInvoiceId?: string
  isSandbox: boolean
  paidAt?: string | null
  payUrl?: string | null
}

/**
 * Verifies live transaction status with CamerPay (`GET /api/payment/{uuid}/status`).
 * Defensively parses both the OpenAPI flat shape and nested `transaction` shape.
 */
export async function getCamerPayTransactionStatus(
  config: CamerPayConfig,
  transactionUuid: string,
): Promise<NormalizedCamerPayStatus> {
  const token = config.token || process.env.CAMERPAY_TOKEN
  if (!token) {
    throw new Error('CamerPay API token is not configured (CAMERPAY_TOKEN missing).')
  }

  const baseUrl = (config.baseUrl || process.env.CAMERPAY_BASE_URL || DEFAULT_BASE_URL).replace(
    /\/$/,
    '',
  )

  const res = await fetch(`${baseUrl}/payment/${encodeURIComponent(transactionUuid)}/status`, {
    method: 'GET',
    headers: getHeaders(token),
  })

  const raw = (await res.json().catch((): null => null)) as Record<string, unknown> | null
  if (!res.ok || !raw) {
    throw new Error(parseCamerPayError(res.status, raw))
  }

  const tx =
    raw.transaction && typeof raw.transaction === 'object'
      ? (raw.transaction as Record<string, unknown>)
      : raw

  const rawAmount = tx.amount
  const amountXaf =
    typeof rawAmount === 'number' ? rawAmount : Number.parseFloat(String(rawAmount ?? '0'))

  return {
    uuid: String(tx.transaction_uuid || tx.uuid || transactionUuid),
    status: String(tx.status || 'pending') as CamerPayStatus,
    amountXaf: Number.isFinite(amountXaf) ? amountXaf : 0,
    currency: String(tx.currency || 'XAF'),
    paymentMethod: tx.payment_method ? String(tx.payment_method) : undefined,
    merchantInvoiceId: tx.merchant_invoice_id ? String(tx.merchant_invoice_id) : undefined,
    isSandbox: Boolean(tx.is_sandbox),
    paidAt: tx.paid_at ? String(tx.paid_at) : null,
    payUrl: tx.pay_url ? String(tx.pay_url) : null,
  }
}

export interface CamerPayWebhookPayload {
  uuid: string
  invoiceId: string
  status: CamerPayStatus
  /** Exact 2-decimal string received (e.g. "10000.00") — required verbatim for HMAC */
  amountRaw: string
  amountXaf: number
  signature: string
  isSandbox: boolean
  failureReason?: string
  failureCode?: string
  recoveredFromFailed: boolean
  recoveredAt?: string
  customerFee?: string
  amountCharged?: string
  /** Optional metadata sent for Payment Links & Hosted Checkout */
  paymentMethod?: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  paymentLinkCode?: string
  paymentLinkId?: string
  paymentLinkTitle?: string
  donorMessage?: string
  /** Sanitized list of parameter keys received (for observability) */
  receivedKeys?: string[]
}

/**
 * Parses CamerPay's callback body (`application/x-www-form-urlencoded` or `application/json`).
 * Preserves exact raw `amount` string for HMAC-SHA256 verification.
 */
export function parseCamerPayWebhookForm(rawBody: string, contentType?: string | null): CamerPayWebhookPayload {
  const map = new Map<string, string>()

  const trimmed = rawBody.trim()
  const looksJson =
    (contentType && contentType.toLowerCase().includes('application/json')) ||
    (trimmed.startsWith('{') && trimmed.endsWith('}'))

  if (looksJson) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>
      const flatten = (obj: Record<string, unknown>, prefix = '') => {
        for (const [k, v] of Object.entries(obj)) {
          const fullKey = prefix ? `${prefix}.${k}` : k
          if (v !== null && v !== undefined && typeof v === 'object' && !Array.isArray(v)) {
            flatten(v as Record<string, unknown>, fullKey)
          } else if (v !== null && v !== undefined) {
            map.set(fullKey, String(v))
            if (!map.has(k)) map.set(k, String(v))
          }
        }
      }
      flatten(parsed)
    } catch {
      // Fallback to URLSearchParams below
    }
  }

  if (map.size === 0) {
    const params = new URLSearchParams(rawBody)
    params.forEach((value, key) => {
      map.set(key, value)
    })
  }

  const pick = (...keys: string[]): string => {
    for (const k of keys) {
      const v = map.get(k)
      if (v !== undefined && v !== '') return v
    }
    return ''
  }

  const amountRaw = pick('amount')
  return {
    uuid: pick('uuid', 'transaction_uuid'),
    invoiceId: pick('invoice_id', 'merchant_invoice_id', 'reference'),
    status: (pick('status') || 'pending') as CamerPayStatus,
    amountRaw,
    amountXaf: Number.parseFloat(amountRaw || '0') || 0,
    signature: pick('signature'),
    isSandbox: pick('is_sandbox') === 'true' || pick('is_sandbox') === '1',
    failureReason: pick('failure_reason') || undefined,
    failureCode: pick('failure_code') || undefined,
    recoveredFromFailed: pick('recovered_from_failed') === 'true' || pick('recovered_from_failed') === '1',
    recoveredAt: pick('recovered_at') || undefined,
    customerFee: pick('customer_fee') || undefined,
    amountCharged: pick('amount_charged') || undefined,
    paymentMethod: pick('payment_method', 'method', 'channel') || undefined,
    customerName:
      pick('customer_name', 'payer_name', 'donateur', 'custom_fields.donateur', 'answers.donateur', 'name') ||
      undefined,
    customerEmail:
      pick('customer_email', 'payer_email', 'email', 'custom_fields.email', 'answers.email') ||
      undefined,
    customerPhone: pick('customer_phone', 'payer_phone', 'phone') || undefined,
    paymentLinkCode:
      pick(
        'payment_link_code',
        'link_code',
        'payment_link_slug',
        'payment_link.code',
        'payment_link.slug',
      ) || undefined,
    paymentLinkId: pick('payment_link_id', 'payment_link.id') || undefined,
    paymentLinkTitle:
      pick('payment_link_title', 'payment_link.title', 'title', 'description', 'label') || undefined,
    donorMessage:
      pick('message', 'donor_message', 'custom_fields.message', 'answers.message', 'note') || undefined,
    receivedKeys: Array.from(map.keys()).filter((k) => k !== 'signature'),
  }
}

/** Computes lowercase hex HMAC-SHA256 over `${uuid}|${invoice_id}|${status}|${amount}` */
export async function computeCamerPaySignature(
  secret: string,
  fields: { uuid: string; invoiceId: string; status: string; amountRaw: string },
): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signedString = `${fields.uuid}|${fields.invoiceId}|${fields.status}|${fields.amountRaw}`
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(signedString))
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Constant-time string comparison for HMAC hex digests */
export function constantTimeEqualHex(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase()
  const normB = b.trim().toLowerCase()
  if (normA.length === 0 || normA.length !== normB.length) return false
  let diff = 0
  for (let i = 0; i < normA.length; i++) {
    diff |= normA.charCodeAt(i) ^ normB.charCodeAt(i)
  }
  return diff === 0
}

/** Verifies CamerPay webhook signature against CAMERPAY_CALLBACK_SECRET */
export async function verifyCamerPayWebhookSignature(
  secret: string,
  payload: Pick<CamerPayWebhookPayload, 'uuid' | 'invoiceId' | 'status' | 'amountRaw'>,
  receivedSignature: string,
): Promise<boolean> {
  if (!secret || !receivedSignature) return false
  const expected = await computeCamerPaySignature(secret, payload)
  return constantTimeEqualHex(expected, receivedSignature)
}
