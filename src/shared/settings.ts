import { isDestinationId } from '../destinations/registry'
import { addressStyle, chainFitsAddress } from './address'
import { ROUTABLE_CHAINS } from './chains'
import type { ChainId, CustomTicker, DestinationId, RecentToken, Settings } from './types'

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  detectDollarTickers: true,
  detectBareTickers: true,
  detectAddresses: true,
  iconVisibility: 'always',
  iconSize: 'sm',
  openInNewTab: true,
  quickMenu: false,
  defaultDestination: 'dexscreener',
  useUsualVenue: true,
  destinationByChain: {},
  hiddenSymbols: [],
  customTickers: [],
  customDestinationTemplate: '',
}

const CHAINS = new Set<ChainId>([
  'bitcoin', 'ethereum', 'solana', 'bnb', 'base', 'arbitrum', 'optimism', 'polygon',
  'avalanche', 'sui', 'ton', 'tron', 'near', 'aptos', 'cardano', 'xrp', 'dogecoin',
  'polkadot', 'litecoin', 'cosmos', 'filecoin', 'sei', 'generic',
])

export function sanitizeSettings(value: unknown): Settings {
  const raw = isRecord(value) ? value : {}
  const destinationByChain: Settings['destinationByChain'] = {}
  if (isRecord(raw.destinationByChain)) {
    for (const chain of ROUTABLE_CHAINS) {
      const destination = raw.destinationByChain[chain]
      if (isDestinationId(destination)) destinationByChain[chain] = destination
    }
  }
  return {
    enabled: bool(raw.enabled, DEFAULT_SETTINGS.enabled),
    detectDollarTickers: bool(raw.detectDollarTickers, DEFAULT_SETTINGS.detectDollarTickers),
    detectBareTickers: bool(raw.detectBareTickers, DEFAULT_SETTINGS.detectBareTickers),
    detectAddresses: bool(raw.detectAddresses, DEFAULT_SETTINGS.detectAddresses),
    iconVisibility: raw.iconVisibility === 'hover' ? 'hover' : 'always',
    iconSize: raw.iconSize === 'md' ? 'md' : 'sm',
    openInNewTab: bool(raw.openInNewTab, DEFAULT_SETTINGS.openInNewTab),
    quickMenu: bool(raw.quickMenu, DEFAULT_SETTINGS.quickMenu),
    defaultDestination: isDestinationId(raw.defaultDestination) ? raw.defaultDestination : DEFAULT_SETTINGS.defaultDestination,
    useUsualVenue: bool(raw.useUsualVenue, DEFAULT_SETTINGS.useUsualVenue),
    destinationByChain,
    hiddenSymbols: sanitizeSymbols(raw.hiddenSymbols),
    customTickers: sanitizeCustom(raw.customTickers),
    customDestinationTemplate: sanitizeTemplate(raw.customDestinationTemplate),
  }
}

export function pushRecent(list: RecentToken[], token: RecentToken, limit = 8): RecentToken[] {
  const key = recentKey(token)
  return [token, ...list.filter((item) => recentKey(item) !== key)].slice(0, limit)
}

export function sanitizeRecent(value: unknown): RecentToken[] {
  if (!Array.isArray(value)) return []
  const out: RecentToken[] = []
  for (const item of value) {
    if (!isRecord(item)) continue
    if (typeof item.symbol !== 'string' || typeof item.name !== 'string') continue
    if (!isChain(item.chain) || typeof item.seenAt !== 'number') continue
    const token: RecentToken = {
      symbol: item.symbol.slice(0, 16),
      name: item.name.slice(0, 48),
      chain: item.chain,
      seenAt: item.seenAt,
    }
    if (typeof item.address === 'string' && addressStyle(item.address)) token.address = item.address
    copyOptional(item, token, 'coingeckoId')
    copyOptional(item, token, 'cmcSlug')
    copyOptional(item, token, 'coinbaseSlug')
    copyOptional(item, token, 'tradingViewSymbol')
    copyOptional(item, token, 'binancePair')
    copyOptional(item, token, 'coinbasePair')
    out.push(token)
    if (out.length >= 8) break
  }
  return out
}

function sanitizeSymbols(value: unknown): string[] {
  const source = Array.isArray(value) ? value : []
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of source) {
    if (typeof item !== 'string') continue
    const symbol = item.toUpperCase().trim()
    if (!/^[A-Z][A-Z0-9]{1,11}$/.test(symbol) || seen.has(symbol)) continue
    seen.add(symbol)
    out.push(symbol)
    if (out.length >= 100) break
  }
  return out
}

function sanitizeCustom(value: unknown): CustomTicker[] {
  if (!Array.isArray(value)) return []
  const out: CustomTicker[] = []
  for (const item of value) {
    if (!isRecord(item) || typeof item.symbol !== 'string') continue
    const symbol = item.symbol.toUpperCase().trim()
    if (!/^[A-Z][A-Z0-9]{1,9}$/.test(symbol)) continue
    const ticker: CustomTicker = { symbol }
    if (typeof item.name === 'string' && item.name.trim()) ticker.name = item.name.trim().slice(0, 48)
    if (isChain(item.chain)) ticker.chain = item.chain
    if (typeof item.address === 'string') {
      const style = addressStyle(item.address.trim())
      if (style && (!ticker.chain || chainFitsAddress(ticker.chain, style))) {
        ticker.address = style === 'evm' ? item.address.trim().toLowerCase() : item.address.trim()
        if (!ticker.chain) ticker.chain = style === 'solana' ? 'solana' : 'ethereum'
      }
    }
    out.push(ticker)
    if (out.length >= 40) break
  }
  return out
}

function sanitizeTemplate(value: unknown): string {
  if (typeof value !== 'string') return ''
  const template = value.trim().slice(0, 500)
  if (/javascript:|data:|file:/i.test(template)) return ''
  return template
}

function copyOptional(from: Record<string, unknown>, to: RecentToken, key: keyof RecentToken): void {
  const value = from[key]
  if (typeof value === 'string' && value.length < 80) {
    to[key] = value as never
  }
}

function recentKey(token: RecentToken): string {
  return `${token.symbol}:${token.chain}:${token.address ?? ''}`
}

function isChain(value: unknown): value is ChainId {
  return typeof value === 'string' && CHAINS.has(value as ChainId)
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isDestination(value: unknown): value is DestinationId {
  return isDestinationId(value)
}
