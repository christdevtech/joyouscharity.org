import type { EmailAdapter, SendEmailOptions } from 'payload'
import { htmlToPlainText } from './emailTemplates'

export interface CloudflareEmailAdapterArgs {
  /** Cloudflare Workers send_email binding (cloudflare.env.EMAIL) */
  binding?: SendEmail
  /** Verified sender address on joyouscharity.org (e.g. notifications@joyouscharity.org) */
  defaultFromAddress?: string
  /** Display name for outgoing emails */
  defaultFromName?: string
  /**
   * When true (or when staging domain isn't onboarded yet), sending failures are
   * logged as structured JSON without throwing so form submissions never crash.
   */
  gracefulFallback?: boolean
}

const normalizeRecipients = (
  value: SendEmailOptions['to'],
): string | string[] | undefined => {
  if (!value) return undefined
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    const mapped = value
      .map((item) => (typeof item === 'string' ? item : item.address))
      .filter(Boolean)
    return mapped.length > 0 ? mapped : undefined
  }
  if (typeof value === 'object' && 'address' in value && value.address) {
    return value.address
  }
  return undefined
}

const normalizeSingleAddress = (
  value: SendEmailOptions['replyTo'],
): string | EmailAddress | undefined => {
  if (!value) return undefined
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    const first = value[0]
    if (!first) return undefined
    return typeof first === 'string'
      ? first
      : { email: first.address, name: first.name || first.address }
  }
  if (typeof value === 'object' && 'address' in value && value.address) {
    return { email: value.address, name: value.name || value.address }
  }
  return undefined
}

/**
 * Payload CMS EmailAdapter backed by Cloudflare Email Service's native Workers
 * `send_email` binding (`env.EMAIL.send(...)`).
 *
 * Configured for `joyouscharity.org` (`notifications@joyouscharity.org`) out of
 * the box. On pre-cutover staging (before joyouscharity.org DNS is onboarded to
 * Cloudflare Email Sending), delivery errors are safely logged so forms & admin
 * flows stay non-blocking, and real delivery activates immediately once the
 * domain is onboarded.
 */
export const cloudflareEmailAdapter = ({
  binding,
  defaultFromAddress = process.env.EMAIL_FROM_ADDRESS || 'notifications@joyouscharity.org',
  defaultFromName = process.env.EMAIL_FROM_NAME || 'Joyous Charity Organization',
  gracefulFallback = String(process.env.EMAIL_STRICT_MODE) !== 'true',
}: CloudflareEmailAdapterArgs): EmailAdapter => {
  return () => ({
    name: 'cloudflare-email-service',
    defaultFromAddress,
    defaultFromName,
    sendEmail: async (message: SendEmailOptions) => {
      const to = normalizeRecipients(message.to)
      const cc = normalizeRecipients(message.cc)
      const bcc = normalizeRecipients(message.bcc)

      if (!to && !cc && !bcc) {
        console.warn(
          JSON.stringify({
            level: 'warn',
            component: 'cloudflare-email-adapter',
            msg: 'Skipped email send: no recipient provided',
            subject: message.subject,
          }),
        )
        return
      }

      const html = typeof message.html === 'string' ? message.html : undefined
      const text =
        typeof message.text === 'string' && message.text.trim().length > 0
          ? message.text
          : html
            ? htmlToPlainText(html)
            : ''

      const fromAddress =
        typeof message.from === 'string'
          ? { email: message.from, name: defaultFromName }
          : message.from && typeof message.from === 'object' && 'address' in message.from
            ? { email: message.from.address, name: message.from.name || defaultFromName }
            : { email: defaultFromAddress, name: defaultFromName }

      const replyTo = normalizeSingleAddress(message.replyTo)

      if (!binding || typeof binding.send !== 'function') {
        console.info(
          JSON.stringify({
            level: 'info',
            component: 'cloudflare-email-adapter',
            msg: 'EMAIL send_email binding unavailable in current runtime; email logged only',
            from: fromAddress.email,
            to,
            subject: message.subject,
          }),
        )
        return
      }

      const payload: EmailMessageBuilder = {
        from: fromAddress,
        ...(to ? { to } : {}),
        ...(cc ? { cc } : {}),
        ...(bcc ? { bcc } : {}),
        ...(replyTo ? { replyTo } : {}),
        subject: message.subject || 'Notification from Joyous Charity Organization',
        ...(html ? { html } : {}),
        text,
      } as EmailMessageBuilder

      try {
        const result = await binding.send(payload)
        console.info(
          JSON.stringify({
            level: 'info',
            component: 'cloudflare-email-adapter',
            msg: 'Email dispatched via Cloudflare Email Service',
            to,
            subject: payload.subject,
            result,
          }),
        )
        return result
      } catch (error) {
        const errMessage = error instanceof Error ? error.message : String(error)
        console.error(
          JSON.stringify({
            level: 'error',
            component: 'cloudflare-email-adapter',
            msg: 'Cloudflare Email Service send failed (expected on staging before joyouscharity.org is onboarded)',
            from: fromAddress.email,
            to,
            subject: payload.subject,
            error: errMessage,
          }),
        )
        if (!gracefulFallback) {
          throw error
        }
        return
      }
    },
  })
}
