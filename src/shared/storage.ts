import { brand } from '../brand'
import type { NormalizedToken, RecentToken, Settings } from './types'
import { sanitizeRecent, sanitizeSettings } from './settings'

export function hasExtensionStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local)
}

export async function loadSettings(): Promise<Settings> {
  try {
    if (!hasExtensionStorage()) return sanitizeSettings(undefined)
    const stored = await chrome.storage.local.get(brand.settingsKey)
    return sanitizeSettings(stored[brand.settingsKey])
  } catch {
    return sanitizeSettings(undefined)
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  if (!hasExtensionStorage()) return
  await chrome.storage.local.set({ [brand.settingsKey]: settings })
}

export function subscribeSettings(listener: (settings: Settings) => void): () => void {
  if (!hasExtensionStorage()) return () => undefined
  const wrapped = (changes: { [key: string]: chrome.storage.StorageChange }, area: chrome.storage.AreaName) => {
    if (area !== 'local' || !changes[brand.settingsKey]) return
    listener(sanitizeSettings(changes[brand.settingsKey].newValue))
  }
  chrome.storage.onChanged.addListener(wrapped)
  return () => chrome.storage.onChanged.removeListener(wrapped)
}

export async function loadRecent(): Promise<RecentToken[]> {
  try {
    if (!hasExtensionStorage()) return []
    const stored = await chrome.storage.local.get(brand.recentKey)
    return sanitizeRecent(stored[brand.recentKey])
  } catch {
    return []
  }
}

export async function saveRecent(tokens: RecentToken[]): Promise<void> {
  if (!hasExtensionStorage()) return
  await chrome.storage.local.set({ [brand.recentKey]: tokens })
}

export function subscribeStore(listener: () => void): () => void {
  if (!hasExtensionStorage()) return () => undefined
  const wrapped = (changes: { [key: string]: chrome.storage.StorageChange }, area: chrome.storage.AreaName) => {
    if (area !== 'local') return
    if (changes[brand.settingsKey] || changes[brand.recentKey]) listener()
  }
  chrome.storage.onChanged.addListener(wrapped)
  return () => chrome.storage.onChanged.removeListener(wrapped)
}

export function toRecent(token: NormalizedToken, now = Date.now()): RecentToken {
  return {
    symbol: token.symbol,
    name: token.name,
    chain: token.chain,
    address: token.address,
    coingeckoId: token.coingeckoId,
    cmcSlug: token.cmcSlug,
    coinbaseSlug: token.coinbaseSlug,
    tradingViewSymbol: token.tradingViewSymbol,
    binancePair: token.binancePair,
    coinbasePair: token.coinbasePair,
    seenAt: now,
  }
}

export function recentToToken(token: RecentToken): NormalizedToken {
  return {
    symbol: token.symbol,
    name: token.name,
    chain: token.chain,
    address: token.address,
    coingeckoId: token.coingeckoId,
    cmcSlug: token.cmcSlug,
    coinbaseSlug: token.coinbaseSlug,
    tradingViewSymbol: token.tradingViewSymbol,
    binancePair: token.binancePair,
    coinbasePair: token.coinbasePair,
    confidence: token.address ? 'exact' : 'high',
    source: 'catalog',
  }
}
