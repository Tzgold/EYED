import { gumroadCheckoutUrl } from '../../../lib/config'
import { clientKey, rateLimit } from '../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'checkout'), 10, 60_000)) {
    return Response.json({ error: 'checkout_failed' }, { status: 429 })
  }
  const url = gumroadCheckoutUrl()
  if (!url) return Response.json({ error: 'checkout_not_configured' }, { status: 503 })
  return Response.json({ url })
}
