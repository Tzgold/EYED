import { describe, expect, it } from 'vitest'
import { GRACE_MS, REVALIDATE_MS } from '../src/license/config'
import { licenseAllows, licenseNeedsCheck, sanitizeLicense, type LicenseRecord } from '../src/license/access'

const record: LicenseRecord = {
  key: 'EYED-TEST-KEY',
  activationId: 'act_1',
  installationId: '2f4c0a4e-6b1d-4c3a-9e2e-1b6a8d0c4f11',
  validatedAt: 1_000_000,
}

describe('license access', () => {
  it('allows a fresh key and a key inside the offline grace window', () => {
    expect(licenseAllows(record, record.validatedAt + 1_000)).toBe(true)
    expect(licenseAllows(record, record.validatedAt + GRACE_MS)).toBe(true)
    expect(licenseAllows(record, record.validatedAt + GRACE_MS + 1)).toBe(false)
    expect(licenseAllows(null, record.validatedAt)).toBe(false)
  })

  it('asks the license server again after a few days without checking on every ticker', () => {
    expect(licenseNeedsCheck(record, record.validatedAt + REVALIDATE_MS - 1)).toBe(false)
    expect(licenseNeedsCheck(record, record.validatedAt + REVALIDATE_MS)).toBe(true)
  })

  it('drops a stored record that is not a license', () => {
    expect(sanitizeLicense({ record: { key: 'x' }, notice: 'revoked' })).toEqual({ record: null, notice: 'revoked' })
    expect(sanitizeLicense(null)).toEqual({ record: null, notice: 'none' })
  })
})
