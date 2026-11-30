import { polarConfig } from '../../../lib/config'
import { isUuid, purchaseFromCheckout } from '../../../lib/polar'
import { clientKey, rateLimit } from '../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'purchase'), 30, 60_000)) {
    return Response.json({ state: 'unavailable' }, { status: 429 })
  }
  const checkoutId = new URL(request.url).searchParams.get('checkout_id') ?? ''
  if (!isUuid(checkoutId)) return Response.json({ state: 'unknown' }, { status: 400 })
  const config = polarConfig()
  if (!config) return Response.json({ state: 'unavailable' }, { status: 503 })
  const result = await purchaseFromCheckout(config, checkoutId)
  return Response.json(result)
}
