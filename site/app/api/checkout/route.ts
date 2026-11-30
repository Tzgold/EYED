import { polarConfig } from '../../../lib/config'
import { createCheckout } from '../../../lib/polar'
import { clientKey, rateLimit } from '../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'checkout'), 10, 60_000)) {
    return Response.json({ error: 'checkout_failed' }, { status: 429 })
  }
  const config = polarConfig()
  if (!config) return Response.json({ error: 'checkout_not_configured' }, { status: 503 })
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null
  const url = await createCheckout(config, ip)
  if (!url) return Response.json({ error: 'checkout_failed' }, { status: 502 })
  return Response.json({ url })
}
