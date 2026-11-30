import { brand } from '../brand'
import { emptyLicense, sanitizeLicense, type LicenseState } from './access'

export async function loadLicense(): Promise<LicenseState> {
  try {
    if (!chrome.storage?.local) return emptyLicense()
    const stored = await chrome.storage.local.get(brand.licenseKey)
    return sanitizeLicense(stored[brand.licenseKey])
  } catch {
    return emptyLicense()
  }
}

export async function saveLicense(state: LicenseState): Promise<void> {
  if (!chrome.storage?.local) return
  await chrome.storage.local.set({ [brand.licenseKey]: state })
}
