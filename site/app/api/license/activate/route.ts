import { gumroadProductId } from '../../../../lib/config'
import { activateGumroadLicense, isLicenseKey } from '../../../../lib/gumroad'
import { policy } from '../../../../lib/policy'
import { isUuid } from '../../../../lib/polar'
import { clientKey, rateLimit } from '../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'activate'), 8, 60_000)) {
    return Response.json({ ok: false, error: 'unavailable' }, { status: 429 })
  }
  const productId = gumroadProductId()
  if (!productId) return Response.json({ ok: false, error: 'unavailable' }, { status: 503 })
  const body = (await request.json().catch(() => null)) as { key?: unknown; installationId?: unknown } | null
  const key = typeof body?.key === 'string' ? body.key.trim() : ''
  const installationId = typeof body?.installationId === 'string' ? body.installationId : ''
  if (!isLicenseKey(key) || !isUuid(installationId)) {
    return Response.json({ ok: false, error: 'invalid' }, { status: 400 })
  }
  const result = await activateGumroadLicense(productId, key, policy.activationLimit)
  return Response.json(result, { status: result.ok ? 200 : result.error === 'unavailable' ? 503 : 403 })
}
