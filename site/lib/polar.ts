import type { PolarConfig } from './config'

const VERSION = '2026-10'

export type LicenseError = 'invalid' | 'revoked' | 'limit' | 'unavailable'

export type ActivationResult =
  | { ok: true; activationId: string | null }
  | { ok: false; error: LicenseError }

export function mapLicenseFailure(status: number, detail: string): LicenseError | 'no_activations' {
  const text = detail.toLowerCase()
  const noActivations = text.includes('does not support') || text.includes('no activation')
  const limited = text.includes('reached') || text.includes('activation limit')
  const dead = text.includes('revok') || text.includes('disabled') || text.includes('expired')
  const causes = [noActivations, limited, dead].filter(Boolean).length
  if (causes > 1) return 'invalid'
  if (noActivations) return 'no_activations'
  if (limited) return 'limit'
  if (dead) return 'revoked'
  if (status === 404 || status === 403 || status === 400) return 'invalid'
  return 'unavailable'
}

export async function createCheckout(config: PolarConfig, ip: string | null): Promise<string | null> {
  const payload: Record<string, unknown> = {
    products: [config.productId],
    success_url: `${config.siteUrl}/success?checkout_id={CHECKOUT_ID}`,
    return_url: config.siteUrl,
  }
  if (ip) payload.customer_ip_address = ip
  const response = await polar(config, '/v1/checkouts/', { method: 'POST', body: JSON.stringify(payload) })
  if (!response.ok || typeof response.body.url !== 'string') return null
  return response.body.url
}

export async function purchaseFromCheckout(config: PolarConfig, checkoutId: string): Promise<
  | { state: 'open' | 'expired' | 'confirmed' | 'failed' | 'unknown' }
  | { state: 'succeeded'; licenseKey: string | null }
  | { state: 'unavailable' }
> {
  const checkout = await polar(config, `/v1/checkouts/${checkoutId}`)
  if (checkout.status === 404) return { state: 'unknown' }
  if (!checkout.ok) return { state: 'unavailable' }
  const status = checkout.body.status
  if (status !== 'succeeded') {
    if (status === 'open' || status === 'expired' || status === 'confirmed' || status === 'failed') return { state: status }
    return { state: 'unknown' }
  }
  const productId = stringField(checkout.body.product_id) ?? stringField(nested(checkout.body.product, 'id'))
  if (productId && productId !== config.productId) return { state: 'unknown' }
  const customerId = stringField(checkout.body.customer_id)
  if (!customerId) return { state: 'succeeded', licenseKey: null }
  const key = await licenseForCustomer(config, customerId)
  return { state: 'succeeded', licenseKey: key }
}

export async function activateLicense(config: PolarConfig, key: string, installationId: string): Promise<ActivationResult> {
  const activated = await polar(config, '/v1/license-keys/activate', {
    method: 'POST',
    body: JSON.stringify({
      key,
      organization_id: config.organizationId,
      label: 'Chrome',
      conditions: { install: installationId },
    }),
  })
  if (!activated.ok) {
    const failure = mapLicenseFailure(activated.status, activated.detail)
    if (failure === 'no_activations') return validateLicense(config, key, installationId, null)
    if (failure === 'unavailable') return { ok: false, error: 'unavailable' }
    return { ok: false, error: failure }
  }
  const activationId = stringField(activated.body.id)
  if (!activationId) return { ok: false, error: 'unavailable' }
  const validated = await validateLicense(config, key, installationId, activationId)
  if (!validated.ok) {
    await polar(config, '/v1/license-keys/deactivate', {
      method: 'POST',
      body: JSON.stringify({ key, organization_id: config.organizationId, activation_id: activationId }),
    })
  }
  return validated
}

export async function validateLicense(
  config: PolarConfig,
  key: string,
  installationId: string,
  activationId: string | null,
): Promise<ActivationResult> {
  const payload: Record<string, unknown> = {
    key,
    organization_id: config.organizationId,
    benefit_id: config.benefitId,
  }
  if (activationId) {
    payload.activation_id = activationId
    payload.conditions = { install: installationId }
  }
  const response = await polar(config, '/v1/license-keys/validate', { method: 'POST', body: JSON.stringify(payload) })
  if (response.ok) return { ok: true, activationId }
  const failure = mapLicenseFailure(response.status, response.detail)
  if (failure === 'no_activations' || failure === 'unavailable') return { ok: false, error: 'unavailable' }
  return { ok: false, error: failure }
}

/** Full refunds disable this product's keys for that customer. Polar remains the source of truth on the next validate. */
export async function disableCustomerKeys(config: PolarConfig, customerId: string): Promise<void> {
  const keys = await listKeys(config, customerId)
  await Promise.all(
    keys
      .filter((item) => item.status === 'granted')
      .map((item) =>
        polar(config, `/v1/license-keys/${item.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'disabled' }),
        }),
      ),
  )
}

async function licenseForCustomer(config: PolarConfig, customerId: string): Promise<string | null> {
  const keys = await listKeys(config, customerId)
  const granted = keys
    .filter((item) => item.status === 'granted')
    .sort((a, b) => b.created.localeCompare(a.created))
  return granted[0]?.key ?? null
}

async function listKeys(config: PolarConfig, customerId: string): Promise<Array<{ id: string; key: string; status: string; created: string }>> {
  const filtered = await readKeyPage(config, customerId, true)
  const page = filtered ?? (await readKeyPage(config, customerId, false))
  return page ?? []
}

async function readKeyPage(config: PolarConfig, customerId: string, withCustomer: boolean): Promise<Array<{ id: string; key: string; status: string; created: string }> | null> {
  const params = new URLSearchParams({ benefit_id: config.benefitId, limit: '100' })
  if (withCustomer) params.set('customer_id', customerId)
  const response = await polar(config, `/v1/license-keys/?${params.toString()}`)
  if (!response.ok) return withCustomer ? null : []
  const items = Array.isArray(response.body.items) ? response.body.items : []
  return items.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const id = stringField(row.id)
    const key = stringField(row.key)
    const status = stringField(row.status)
    const owner = stringField(row.customer_id)
    if (!id || !key || !status || owner !== customerId) return []
    return [{ id, key, status, created: stringField(row.created_at) ?? '' }]
  })
}

async function polar(config: PolarConfig, path: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; detail: string; body: Record<string, unknown> }> {
  try {
    const response = await fetch(`${config.api}${path}`, {
      ...init,
      headers: {
        authorization: `Bearer ${config.token}`,
        'content-type': 'application/json',
        'polar-version': VERSION,
        ...(init.headers ?? {}),
      },
    })
    const text = await response.text()
    const parsed = text ? (JSON.parse(text) as unknown) : {}
    const body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
    return { ok: response.ok, status: response.status, detail: errorDetail(body), body }
  } catch {
    return { ok: false, status: 0, detail: '', body: {} }
  }
}

function errorDetail(body: Record<string, unknown>): string {
  if (typeof body.detail === 'string') return body.detail
  if (Array.isArray(body.detail)) return JSON.stringify(body.detail)
  return ''
}

function stringField(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

function nested(value: unknown, key: string): unknown {
  if (!value || typeof value !== 'object') return null
  return (value as Record<string, unknown>)[key]
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export function isActivationId(value: string): boolean {
  return /^[A-Za-z0-9_-]{8,80}$/.test(value)
}
