import { licenseAllows } from '../license/access'
import { loadLicense } from '../license/storage'
import type { NormalizedToken } from '../shared/types'
import { loadSettings, subscribeSettings } from '../shared/storage'
import { brand } from '../brand'
import type { LookupResult, Runtime } from './start'

export function createExtensionRuntime(): Runtime {
  return {
    getSettings: () => loadSettings(),
    subscribe: (listener) => subscribeSettings(listener),
    openUrl(url, newTab) {
      if (!chrome.runtime?.id) return
      chrome.runtime.sendMessage({ type: 'OPEN_URL', url, newTab }, () => {
        void chrome.runtime.lastError
      })
    },
    lookup(query) {
      return new Promise((resolve) => {
        if (!chrome.runtime?.id) {
          resolve({ ok: false, tokens: [] })
          return
        }
        chrome.runtime.sendMessage({ type: 'LOOKUP', query }, (response: LookupResult | undefined) => {
          if (chrome.runtime.lastError || !response) {
            resolve({ ok: false, tokens: [] })
            return
          }
          const tokens = Array.isArray(response.tokens) ? response.tokens.filter(isToken) : []
          resolve({ ok: response.ok === true, tokens })
        })
      })
    },
    recordRecent(token) {
      if (!chrome.runtime?.id) return
      chrome.runtime.sendMessage({ type: 'RECORD_RECENT', token }, () => {
        void chrome.runtime.lastError
      })
    },
    async license() {
      const state = await loadLicense()
      return licenseAllows(state.record, Date.now())
    },
    subscribeLicense(listener) {
      if (!chrome.storage?.onChanged) return () => undefined
      const wrapped = (changes: { [key: string]: chrome.storage.StorageChange }, area: chrome.storage.AreaName) => {
        if (area !== 'local' || !changes[brand.licenseKey]) return
        void loadLicense().then((state) => listener(licenseAllows(state.record, Date.now())))
      }
      chrome.storage.onChanged.addListener(wrapped)
      return () => chrome.storage.onChanged.removeListener(wrapped)
    },
  }
}

function isToken(value: unknown): value is NormalizedToken {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<NormalizedToken>
  return typeof row.symbol === 'string' && typeof row.name === 'string' && typeof row.chain === 'string'
}
