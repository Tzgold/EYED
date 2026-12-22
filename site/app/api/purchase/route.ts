import { gumroadProductId } from '../../../lib/config'
import { isLicenseKey, validateGumroadLicense } from '../../../lib/gumroad'
import { clientKey, rateLimit } from '../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!rateLimit(clientKey(request, 'purchase'), 30, 60_000)) {
    return Response.json({ state: 'unavailable' }, { status: 429 })
  }
  const key = new URL(request.url).searchParams.get('key')?.trim() ?? ''
  if (!isLicenseKey(key)) return Response.json({ state: 'unknown' }, { status: 400 })
  const productId = gumroadProductId()
  if (!productId) return Response.json({ state: 'unavailable' }, { status: 503 })
  const result = await validateGumroadLicense(productId, key)
  if (!result.ok) {
    if (result.error === 'unavailable') return Response.json({ state: 'unavailable' }, { status: 503 })
    return Response.json({ state: 'failed' })
  }
  return Response.json({ state: 'succeeded', licenseKey: key })
}
