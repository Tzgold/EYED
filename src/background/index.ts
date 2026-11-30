import { isAllowedDestination } from '../destinations/allowlist'
import { activateLicense, licenseAllowsOpen, licenseSnapshot, revalidate } from '../license/service'
import { parseDexScreenerSearch } from '../token/dexscreener'
import { pushRecent, sanitizeRecent } from '../shared/settings'
import { loadRecent, loadSettings, saveRecent, saveSettings } from '../shared/storage'
import type { LookupResult } from '../content/start'
import type { RecentToken } from '../shared/types'

const cache = new Map<string, { at: number; tokens: LookupResult['tokens'] }>()

chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
  void handle(message, sender)
    .then(sendResponse)
    .catch(() => sendResponse({ ok: false, tokens: [] }))
  return true
})

chrome.commands.onCommand.addListener((command) => {
  if (command !== 'toggle-enabled') return
  void loadSettings().then((settings) => saveSettings({ ...settings, enabled: !settings.enabled }))
})

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('eyed-license', { periodInMinutes: 360 })
  void revalidate()
})

chrome.runtime.onStartup.addListener(() => {
  void revalidate()
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'eyed-license') void revalidate()
})

async function handle(message: unknown, sender: chrome.runtime.MessageSender): Promise<unknown> {
  if (!message || typeof message !== 'object') return { ok: false }
  const payload = message as { type?: string; url?: string; newTab?: boolean; query?: string; token?: RecentToken; key?: string }
  if (payload.type === 'LICENSE_STATUS') return licenseSnapshot()
  if (payload.type === 'LICENSE_ACTIVATE' && typeof payload.key === 'string') return activateLicense(payload.key)
  if (payload.type === 'OPEN_URL' && typeof payload.url === 'string') {
    if (!(await licenseAllowsOpen())) return { ok: false }
    const settings = await loadSettings()
    if (!isAllowedDestination(payload.url, settings.customDestinationTemplate)) return { ok: false }
    const create = () => chrome.tabs.create({ url: payload.url })
    if (payload.newTab === false && sender.tab?.id !== undefined) {
      try {
        await chrome.tabs.update(sender.tab.id, { url: payload.url })
      } catch {
        await create()
      }
    } else {
      await create()
    }
    return { ok: true }
  }
  if (payload.type === 'LOOKUP' && typeof payload.query === 'string') {
    if (!(await licenseAllowsOpen())) return { ok: false, tokens: [] }
    return lookup(payload.query)
  }
  if (payload.type === 'RECORD_RECENT' && payload.token) {
    if (!(await licenseAllowsOpen())) return { ok: false }
    const token = sanitizeRecent([payload.token])[0]
    if (!token) return { ok: false }
    const list = await loadRecent()
    await saveRecent(pushRecent(list, token))
    return { ok: true }
  }
  return { ok: false }
}

async function lookup(query: string): Promise<LookupResult> {
  const key = query.trim()
  if (!key || key.length > 90) return { ok: true, tokens: [] }
  const cached = cache.get(key)
  if (cached && Date.now() - cached.at < 10 * 60_000) return { ok: true, tokens: cached.tokens }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(key)}`,
      { signal: controller.signal },
    )
    if (!response.ok) return { ok: false, tokens: [] }
    const tokens = parseDexScreenerSearch(await response.json(), key)
    cache.set(key, { at: Date.now(), tokens })
    return { ok: true, tokens }
  } catch {
    return { ok: false, tokens: [] }
  } finally {
    clearTimeout(timer)
  }
}
