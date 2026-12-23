import { canonicalSymbol, COIN_NAMES, isBareSafe, isKnownSymbol } from '../token/catalog'
import type { Candidate, CustomTicker, Settings } from '../shared/types'
import { detectChain, hasCryptoContext } from '../shared/chains'
import { isEvmAddress, isSolanaAddress } from '../shared/address'
import { equityVenue, isBlockedSymbol, isHashtagNoise, stripTradingPair } from './filters'

export interface DetectIndex {
  hidden: Set<string>
  custom: Map<string, CustomTicker>
  detectDollarTickers: boolean
  detectBareTickers: boolean
  detectAddresses: boolean
}

const MAX_PER_NODE = 20

export function findCandidates(text: string, index: DetectIndex, context = text): Candidate[] {
  if (!text || text.length > 50_000) return []
  const DOLLAR = /(^|[^A-Za-z0-9])\$([A-Za-z][A-Za-z0-9]{1,14})(?![A-Za-z0-9])/g
  const HASH = /(^|[^A-Za-z0-9])#([A-Za-z][A-Za-z0-9]{1,14})(?![A-Za-z0-9])/g
  const BARE = /(^|[^A-Za-z0-9_])([A-Za-z][A-Za-z0-9]{1,9})(?![A-Za-z0-9_])/g
  const EVM = /(^|[^A-Za-z0-9])(0x[a-fA-F0-9]{40})(?![A-Za-z0-9])/g
  const SOL = /(^|[^A-Za-z0-9])([1-9A-HJ-NP-Za-km-z]{43,44})(?![A-Za-z0-9])/g
  const found: Candidate[] = []

  if (index.detectAddresses) {
    for (const match of text.matchAll(EVM)) {
      const address = match[2]
      if (!address || !isEvmAddress(address)) continue
      const start = (match.index ?? 0) + match[1].length
      const hint = chainNear(text, start, start + address.length, context)
      found.push({
        kind: 'address',
        start,
        end: start + address.length,
        text: address,
        symbol: address,
        address,
        addressStyle: 'evm',
        chainHint: hint && hint !== 'solana' && hint !== 'bitcoin' ? hint : null,
      })
    }
    for (const match of text.matchAll(SOL)) {
      const address = match[2]
      if (!address || !isSolanaAddress(address)) continue
      const start = (match.index ?? 0) + match[1].length
      found.push({
        kind: 'address',
        start,
        end: start + address.length,
        text: address,
        symbol: address,
        address,
        addressStyle: 'solana',
        chainHint: 'solana',
      })
    }
  }

  if (index.detectDollarTickers) {
    for (const match of text.matchAll(DOLLAR)) {
      const raw = match[2]
      if (!raw) continue
      const start = (match.index ?? 0) + match[1].length
      const end = start + 1 + raw.length
      const nearby = focus(text, start, end, context)
      const ticker = acceptTicker(raw, index, 'dollar', nearby)
      if (!ticker) continue
      found.push({
        kind: 'ticker',
        start,
        end,
        text: text.slice(start, end),
        symbol: ticker,
        chainHint: equityVenue(ticker) ? null : detectChain(nearby),
      })
    }
    for (const match of text.matchAll(HASH)) {
      const raw = match[2]
      if (!raw) continue
      const start = (match.index ?? 0) + match[1].length
      const end = start + 1 + raw.length
      const nearby = focus(text, start, end, context)
      const ticker = acceptTicker(raw, index, 'hash', nearby)
      if (!ticker) continue
      found.push({
        kind: 'ticker',
        start,
        end,
        text: text.slice(start, end),
        symbol: ticker,
        chainHint: equityVenue(ticker) ? null : detectChain(nearby),
      })
    }
  }

  if (index.detectBareTickers) {
    const namePattern = coinNamePattern()
    for (const match of text.matchAll(namePattern)) {
      const raw = match[2]
      const symbol = raw ? COIN_NAMES.find(([name]) => name === raw.toLowerCase())?.[1] : undefined
      if (!raw || !symbol || index.hidden.has(symbol)) continue
      const start = (match.index ?? 0) + match[1].length
      const end = start + raw.length
      const nearby = focus(text, start, end, context)
      found.push({
        kind: 'ticker',
        start,
        end,
        text: text.slice(start, end),
        symbol,
        chainHint: detectChain(nearby),
      })
    }
    for (const match of text.matchAll(BARE)) {
      const raw = match[2]
      if (!raw) continue
      const start = (match.index ?? 0) + match[1].length
      if (text[start - 1] === '$') continue
      const end = start + raw.length
      const nearby = focus(text, start, end, context)
      const ticker = acceptTicker(raw, index, 'bare', nearby)
      if (!ticker) continue
      found.push({
        kind: 'ticker',
        start,
        end,
        text: raw,
        symbol: ticker,
        chainHint: detectChain(nearby),
      })
    }
  }

  return absorb(found).slice(0, MAX_PER_NODE)
}

function coinNamePattern(): RegExp {
  const body = COIN_NAMES.map(([name]) => name.replace(/ /g, '\\s+')).join('|')
  return new RegExp(`(^|[^A-Za-z0-9])(${body})(?![A-Za-z0-9])`, 'gi')
}

function focus(text: string, start: number, end: number, context: string): string {
  const local = text.slice(Math.max(0, start - 36), Math.min(text.length, end + 28))
  if (context === text) return local
  const snippet = text.slice(start, end)
  const at = context.indexOf(snippet)
  if (at < 0) return `${local} ${context.slice(0, 120)}`
  return context.slice(Math.max(0, at - 36), Math.min(context.length, at + snippet.length + 28))
}

function chainNear(text: string, start: number, end: number, context: string): ReturnType<typeof detectChain> {
  return detectChain(focus(text, start, end, context))
}

function acceptTicker(raw: string, index: DetectIndex, kind: 'dollar' | 'hash' | 'bare', context: string): string | null {
  const known = (base: string) => isKnownSymbol(canonicalSymbol(base)) || index.custom.has(base)
  const stripped = stripTradingPair(raw, known)
  if (!stripped) return null
  const symbol = canonicalSymbol(stripped)
  if (symbol.length < 2 || symbol.length > 12) return null
  if (index.hidden.has(symbol)) return null
  if (index.custom.has(symbol)) return symbol
  if (equityVenue(symbol)) return kind === 'bare' ? null : symbol
  if (isBlockedSymbol(symbol) || isHashtagNoise(symbol)) return null
  if (kind === 'bare') {
    if (!isKnownSymbol(symbol)) return null
    if (raw !== raw.toUpperCase()) {
      if (symbol.length < 3 || !isBareSafe(symbol)) return null
      return symbol
    }
    if (!isBareSafe(symbol) && !hasCryptoContext(context)) return null
    return symbol
  }
  if (kind === 'hash') {
    if (isKnownSymbol(symbol) || looksLikeCoinTag(raw)) return symbol
    return null
  }
  if (symbol.length === 2 && !isKnownSymbol(symbol)) return null
  return symbol
}

function looksLikeCoinTag(raw: string): boolean {
  if (/^[A-Z][A-Z0-9]{1,11}$/.test(raw)) return true
  return /[A-Z]/.test(raw) && /[a-z]/.test(raw)
}

export function createDetectIndex(settings: Settings): DetectIndex {
  const custom = new Map<string, CustomTicker>()
  for (const ticker of settings.customTickers) custom.set(ticker.symbol, ticker)
  return {
    hidden: new Set(settings.hiddenSymbols),
    custom,
    detectDollarTickers: settings.detectDollarTickers,
    detectBareTickers: settings.detectBareTickers,
    detectAddresses: settings.detectAddresses,
  }
}

function absorb(matches: Candidate[]): Candidate[] {
  matches.sort((a, b) => a.start - b.start || b.end - a.end)
  const kept: Candidate[] = []
  let end = -1
  for (const match of matches) {
    if (match.start < end) continue
    kept.push(match)
    end = match.end
  }
  return kept
}
