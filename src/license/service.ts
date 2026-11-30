import { LICENSE_API_ORIGIN } from './config'
import { licenseAllows, licenseNeedsCheck, type LicenseRecord, type LicenseState } from './access'
import { loadLicense, saveLicense } from './storage'

export type LicenseError = 'malformed' | 'invalid' | 'revoked' | 'limit' | 'unavailable'

const ERRORS = new Set<LicenseError>(['malformed', 'invalid', 'revoked', 'limit', 'unavailable'])

let checking: Promise<void> | null = null

export async function licenseSnapshot(now = Date.now()): Promise<{ allowed: boolean; notice: LicenseState['notice'] }> {
  const state = await loadLicense()
  if (licenseNeedsCheck(state.record, now)) void revalidate()
  return { allowed: licenseAllows(state.record, now), notice: state.notice }
}

export async function activateLicense(key: string): Promise<{ ok: true } | { ok: false; error: LicenseError }> {
  const trimmed = key.trim()
  if (trimmed.length < 8 || trimmed.length > 200) return { ok: false, error: 'malformed' }
  const current = await loadLicense()
  const installationId = current.record?.installationId ?? crypto.randomUUID()
  const response = await post('/api/license/activate', { key: trimmed, installationId })
  if (!response) return { ok: false, error: 'unavailable' }
  if (!response.ok) return { ok: false, error: response.error ?? 'invalid' }
  const record: LicenseRecord = {
    key: trimmed,
    activationId: typeof response.activationId === 'string' ? response.activationId : null,
    installationId,
    validatedAt: Date.now(),
  }
  await saveLicense({ record, notice: 'none' })
  return { ok: true }
}

export async function revalidate(now = Date.now()): Promise<void> {
  if (checking) return checking
  checking = runRevalidate(now).finally(() => {
    checking = null
  })
  return checking
}

async function runRevalidate(now: number): Promise<void> {
  const state = await loadLicense()
  const record = state.record
  if (!record || !licenseNeedsCheck(record, now)) return
  const response = await post('/api/license/validate', {
    key: record.key,
    installationId: record.installationId,
    activationId: record.activationId,
  })
  if (!response) return
  if (response.ok) {
    await saveLicense({ record: { ...record, validatedAt: Date.now() }, notice: 'none' })
    return
  }
  if (response.error === 'unavailable') return
  await saveLicense({ record: null, notice: response.error === 'revoked' ? 'revoked' : 'none' })
}

async function post(
  path: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; error?: LicenseError; activationId?: string | null } | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(`${LICENSE_API_ORIGIN}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; activationId?: string | null } | null
    const error = payload && ERRORS.has(payload.error as LicenseError) ? (payload.error as LicenseError) : undefined
    return { ok: response.ok && payload?.ok === true, error, activationId: payload?.activationId }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function licenseAllowsOpen(): Promise<boolean> {
  const state = await loadLicense()
  return licenseAllows(state.record, Date.now())
}
