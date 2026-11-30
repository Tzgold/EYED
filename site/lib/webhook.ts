import { createHmac, timingSafeEqual } from 'node:crypto'

const TOLERANCE_SECONDS = 5 * 60

/**
 * Polar signs deliveries with Standard Webhooks. Secrets created before
 * 8 September 2026 use the raw secret string as the HMAC key. Newer secrets
 * use the base64 payload after `whsec_`. Both are checked.
 */
export function verifyPolarWebhook(body: string, headers: Headers, secret: string, now = Date.now()): boolean {
  const id = headers.get('webhook-id') ?? ''
  const timestamp = headers.get('webhook-timestamp') ?? ''
  const signature = headers.get('webhook-signature') ?? ''
  if (!id || !timestamp || !signature || !secret) return false
  const seconds = Number(timestamp)
  if (!Number.isFinite(seconds) || Math.abs(now / 1000 - seconds) > TOLERANCE_SECONDS) return false
  const signed = `${id}.${timestamp}.${body}`
  const candidates = signature
    .split(' ')
    .map((part) => part.startsWith('v1,') ? part.slice(3) : '')
    .filter(Boolean)
  return keysFor(secret).some((key) => candidates.some((candidate) => safeEqual(hmac(key, signed), candidate)))
}

function keysFor(secret: string): Buffer[] {
  const keys = [Buffer.from(secret, 'utf8')]
  if (secret.startsWith('whsec_')) {
    try {
      const decoded = Buffer.from(secret.slice(6), 'base64')
      if (decoded.length > 0) keys.push(decoded)
    } catch {
      // The secret is still checked as raw text.
    }
  }
  return keys
}

function hmac(key: Buffer, value: string): string {
  return createHmac('sha256', key).update(value).digest('base64')
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
