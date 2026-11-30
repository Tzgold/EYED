import { GRACE_MS, REVALIDATE_MS } from './config'

export interface LicenseRecord {
  key: string
  activationId: string | null
  installationId: string
  validatedAt: number
}

export type LicenseNotice = 'none' | 'revoked'

export interface LicenseState {
  record: LicenseRecord | null
  notice: LicenseNotice
}

export function emptyLicense(): LicenseState {
  return { record: null, notice: 'none' }
}

export function isLicenseRecord(value: unknown): value is LicenseRecord {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<LicenseRecord>
  return (
    typeof row.key === 'string' &&
    row.key.length > 0 &&
    (row.activationId === null || typeof row.activationId === 'string') &&
    typeof row.installationId === 'string' &&
    typeof row.validatedAt === 'number'
  )
}

export function sanitizeLicense(value: unknown): LicenseState {
  if (!value || typeof value !== 'object') return emptyLicense()
  const row = value as Partial<LicenseState>
  return {
    record: isLicenseRecord(row.record) ? row.record : null,
    notice: row.notice === 'revoked' ? 'revoked' : 'none',
  }
}

/** A stored key may run the extension. Beyond the grace window it must be checked again first. */
export function licenseAllows(record: LicenseRecord | null, now: number): boolean {
  if (!record) return false
  return now - record.validatedAt <= GRACE_MS
}

export function licenseNeedsCheck(record: LicenseRecord | null, now: number): boolean {
  if (!record) return false
  return now - record.validatedAt >= REVALIDATE_MS
}
