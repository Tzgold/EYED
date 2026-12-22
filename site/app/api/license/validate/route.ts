import { gumroadProductId } from '../../../../lib/config'
import { isLicenseKey, validateGumroadLicense } from '../../../../lib/gumroad'
import { isActivationId, isUuid } from '../../../../lib/polar'
import { clientKey, rateLimit } from '../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'validate'), 20, 60_000)) {
    return Response.json({ ok: false, error: 'unavailable' }, { status: 429 })
  }
  const productId = gumroadProductId()
  if (!productId) return Response.json({ ok: false, error: 'unavailable' }, { status: 503 })
  const body = (await request.json().catch(() => null)) as { key?: unknown; installationId?: unknown; activationId?: unknown } | null
  const key = typeof body?.key === 'string' ? body.key.trim() : ''
  const installationId = typeof body?.installationId === 'string' ? body.installationId : ''
  const activationId = typeof body?.activationId === 'string' ? body.activationId : null
  if (!isLicenseKey(key) || !isUuid(installationId)) {
    return Response.json({ ok: false, error: 'invalid' }, { status: 400 })
  }
  if (activationId && !isActivationId(activationId)) return Response.json({ ok: false, error: 'invalid' }, { status: 400 })
  const result = await validateGumroadLicense(productId, key)
  return Response.json(result, { status: result.ok ? 200 : result.error === 'unavailable' ? 503 : 403 })
}
