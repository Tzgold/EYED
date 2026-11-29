import type { NormalizedToken } from '../shared/types'
import { loadSettings, subscribeSettings } from '../shared/storage'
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
  }
}

function isToken(value: unknown): value is NormalizedToken {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<NormalizedToken>
  return typeof row.symbol === 'string' && typeof row.name === 'string' && typeof row.chain === 'string'
}
