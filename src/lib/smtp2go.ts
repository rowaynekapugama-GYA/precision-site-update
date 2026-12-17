/**
 * Sending through SMTP2GO with an honest answer (17 December 2026).
 *
 * SMTP2GO answers 200 even when it could not take a recipient: the response then lists it
 * under data.failed. A send only counts when the answer is 200, data.succeeded is at least 1
 * and data.failed is 0. Anything else returns a one-line reason (error code and message,
 * never the key) for the Vercel logs and the Enquiries list.
 */

/** reason is empty when the send counted */
export type SendResult = { ok: boolean; reason: string }

export function smtp2goVerdict(status: number, body: unknown): SendResult {
  const d = (body && typeof body === 'object' ? (body as Record<string, any>).data : null) || {}
  const succeeded = Number(d.succeeded ?? 0)
  const failed = Number(d.failed ?? 0)
  if (status >= 200 && status < 300 && succeeded >= 1 && failed === 0) return { ok: true, reason: '' }
  const parts = [`HTTP ${status}`]
  if (d.error_code) parts.push(String(d.error_code))
  if (d.error) parts.push(String(d.error))
  if (failed) parts.push(`${failed} failed`)
  if (Array.isArray(d.failures) && d.failures.length) parts.push(d.failures.map((f: unknown) => String(f)).join('; '))
  if (!d.error && !failed && !(succeeded >= 1)) parts.push('no recipient accepted')
  return { ok: false, reason: parts.join(', ').replace(/[\r\n]+/g, ' ').slice(0, 300) }
}

export async function smtp2goSend(apiKey: string, payload: Record<string, unknown>): Promise<SendResult> {
  try {
    const r = await fetch(process.env.SMTP2GO_ENDPOINT || 'https://api.smtp2go.com/v3/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Smtp2go-Api-Key': apiKey },
      body: JSON.stringify(payload),
    })
    const data = await r.json().catch(() => ({}))
    return smtp2goVerdict(r.status, data)
  } catch (err) {
    return { ok: false, reason: `request failed: ${(err as Error).name}` }
  }
}
