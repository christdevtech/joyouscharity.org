/**
 * Server-side Cloudflare Turnstile Siteverify helper.
 * If TURNSTILE_SECRET_KEY is not configured yet (e.g. local dev / early staging),
 * logs a structured notice and allows verification cleanly so dev/staging flows stay testable.
 */
export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null,
): Promise<{ success: boolean; error?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY

  if (!secretKey) {
    console.info(
      JSON.stringify({
        level: 'info',
        component: 'turnstile',
        msg: 'TURNSTILE_SECRET_KEY not set; skipping remote Turnstile check in dev/staging',
      }),
    )
    return { success: true }
  }

  if (!token) {
    return { success: false, error: 'Please complete the bot verification challenge.' }
  }

  try {
    const formData = new URLSearchParams()
    formData.append('secret', secretKey)
    formData.append('response', token)
    if (remoteIp) formData.append('remoteip', remoteIp)

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    })

    const data = (await response.json()) as { success?: boolean; 'error-codes'?: string[] }
    if (!data.success) {
      return {
        success: false,
        error: `Verification failed (${(data['error-codes'] || ['invalid-token']).join(', ')}). Please retry.`,
      }
    }

    return { success: true }
  } catch (error) {
    console.error(
      JSON.stringify({
        level: 'error',
        component: 'turnstile',
        msg: 'Turnstile Siteverify network error',
        error: error instanceof Error ? error.message : String(error),
      }),
    )
    return { success: false, error: 'Unable to verify security check right now. Please try again.' }
  }
}
