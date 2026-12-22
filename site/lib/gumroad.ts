export type LicenseError = 'invalid' | 'revoked' | 'limit' | 'unavailable'

export type ActivationResult =
  | { ok: true; activationId: string | null }
  | { ok: false; error: LicenseError }

type GumroadFetch = (url: string, init?: RequestInit) => Promise<Response>

const VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify'

export async function validateGumroadLicense(
  productId: string,
  key: string,
  request: GumroadFetch = fetch,
): Promise<ActivationResult> {
  const checked = await verify(productId, key, false, request)
  if (!checked.ok) return { ok: false, error: checked.error }
  return { ok: true, activationId: null }
}

export async function activateGumroadLicense(
  productId: string,
  key: string,
  activationLimit: number,
  request: GumroadFetch = fetch,
): Promise<ActivationResult> {
  const current = await verify(productId, key, false, request)
  if (!current.ok) return { ok: false, error: current.error }
  if (current.uses >= activationLimit) return { ok: false, error: 'limit' }
  const counted = await verify(productId, key, true, request)
  if (!counted.ok) return { ok: false, error: counted.error }
  if (counted.uses > activationLimit) return { ok: false, error: 'limit' }
  return { ok: true, activationId: null }
}

async function verify(
  productId: string,
  key: string,
  increment: boolean,
  request: GumroadFetch,
): Promise<ActivationResult & { uses: number }> {
  try {
    const body = new URLSearchParams({
      product_id: productId,
      license_key: key,
      increment_uses_count: increment ? 'true' : 'false',
    })
    const response = await request(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    })
    if (response.status === 404) return { ok: false, error: 'invalid', uses: 0 }
    if (!response.ok) return { ok: false, error: 'unavailable', uses: 0 }
    const payload = (await response.json()) as Record<string, unknown>
    if (payload.success !== true) return { ok: false, error: 'invalid', uses: 0 }
    const purchase = payload.purchase && typeof payload.purchase === 'object' ? (payload.purchase as Record<string, unknown>) : null
    if (!purchase) return { ok: false, error: 'unavailable', uses: 0 }
    if (typeof purchase.product_id === 'string' && purchase.product_id !== productId) {
      return { ok: false, error: 'invalid', uses: 0 }
    }
    if (purchase.refunded === true || purchase.chargebacked === true || (purchase.disputed === true && purchase.dispute_won !== true)) {
      return { ok: false, error: 'revoked', uses: 0 }
    }
    const uses = typeof payload.uses === 'number' && Number.isFinite(payload.uses) ? payload.uses : 0
    return { ok: true, activationId: null, uses }
  } catch {
    return { ok: false, error: 'unavailable', uses: 0 }
  }
}

export function isLicenseKey(value: string): boolean {
  return value.length >= 8 && value.length <= 200
}
