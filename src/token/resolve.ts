import { equityVenue } from '../detection/filters'
import { catalogBySymbol } from './catalog'
import { EVM_CHAINS } from '../shared/chains'
import { chainFitsAddress, shortAddress } from '../shared/address'
import type {
  Candidate,
  ChainId,
  CustomTicker,
  NormalizedToken,
  Resolution,
  TokenRecord,
  TokenSource,
} from '../shared/types'

export function resolveCandidate(
  candidate: Candidate,
  customTickers: readonly CustomTicker[],
): Resolution {
  if (candidate.kind === 'address' && candidate.address && candidate.addressStyle) {
    return resolveAddress(candidate.address, candidate.addressStyle, candidate.chainHint)
  }
  return resolveSymbol(candidate.symbol, candidate.chainHint, customTickers)
}

export function resolveSymbol(
  symbol: string,
  chainHint: ChainId | null,
  customTickers: readonly CustomTicker[] = [],
): Resolution {
  const venue = equityVenue(symbol)
  if (venue) {
    const token: NormalizedToken = {
      symbol,
      name: symbol,
      chain: 'generic',
      tradingViewSymbol: venue,
      confidence: 'exact',
      source: 'catalog',
    }
    return { status: 'unique', query: symbol, token, matches: [token], needsLookup: false }
  }
  const custom = customTickers
    .filter((ticker) => ticker.symbol === symbol)
    .map((ticker) => customToToken(ticker))
  const catalog = catalogBySymbol(symbol).map((record) => recordToToken(record, 'catalog'))
  const entries = dedupe([...custom, ...catalog])

  if (entries.length === 0) {
    return { status: 'unresolved', query: symbol, matches: [], needsLookup: true }
  }

  const hinted = chainHint ? entries.filter((token) => token.chain === chainHint) : []
  if (hinted.length === 1) {
    const token = { ...hinted[0], confidence: entries.length > 1 ? 'context' as const : hinted[0].confidence }
    return {
      status: 'unique',
      query: symbol,
      token,
      matches: [token],
      needsLookup: false,
    }
  }
  if (hinted.length > 1) {
    return { status: 'ambiguous', query: symbol, matches: hinted, needsLookup: false }
  }
  if (chainHint && entries.length > 0 && !entries.some((token) => token.chain === chainHint)) {
    return {
      status: 'ambiguous',
      query: symbol,
      matches: entries,
      token: undefined,
      needsLookup: true,
    }
  }
  if (entries.length === 1) {
    return { status: 'unique', query: symbol, token: entries[0], matches: entries, needsLookup: false }
  }
  return { status: 'ambiguous', query: symbol, matches: entries, needsLookup: false }
}

function resolveAddress(
  address: string,
  style: 'evm' | 'solana',
  chainHint: ChainId | null,
): Resolution {
  if (style === 'solana') {
    const token = addressToken(address, 'solana', 'exact')
    return { status: 'unique', query: address, token, matches: [token], needsLookup: false }
  }
  if (chainHint && chainFitsAddress(chainHint, 'evm')) {
    const token = addressToken(address, chainHint, 'exact')
    return { status: 'unique', query: address, token, matches: [token], needsLookup: false }
  }
  const matches = EVM_CHAINS.map((chain) => addressToken(address, chain, 'ambiguous'))
  return { status: 'ambiguous', query: address, matches, needsLookup: true }
}

function addressToken(address: string, chain: ChainId, confidence: NormalizedToken['confidence']): NormalizedToken {
  return {
    symbol: shortAddress(address),
    name: 'Contract',
    chain,
    address,
    confidence,
    source: 'address',
  }
}

export function recordToToken(record: TokenRecord, source: TokenSource): NormalizedToken {
  return {
    symbol: record.symbol,
    name: record.name,
    chain: record.chain,
    address: record.address,
    coingeckoId: record.coingeckoId,
    cmcSlug: record.cmcSlug,
    coinbaseSlug: record.coinbaseSlug,
    tradingViewSymbol: record.tradingViewSymbol,
    binancePair: record.binancePair,
    coinbasePair: record.coinbasePair,
    confidence: source === 'custom' ? 'high' : 'high',
    source,
  }
}

function customToToken(ticker: CustomTicker): NormalizedToken {
  return {
    symbol: ticker.symbol,
    name: ticker.name || ticker.symbol,
    chain: ticker.chain ?? 'generic',
    address: ticker.address,
    confidence: ticker.address ? 'exact' : 'high',
    source: 'custom',
  }
}

export function dedupe(tokens: NormalizedToken[]): NormalizedToken[] {
  const seen = new Set<string>()
  const out: NormalizedToken[] = []
  for (const token of tokens) {
    const key = `${token.symbol}:${token.chain}:${token.address ?? ''}:${token.source}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(token)
  }
  return out
}

export function mergeMatches(existing: NormalizedToken[], incoming: NormalizedToken[], limit = 6): NormalizedToken[] {
  const seen = new Set(existing.map(matchKey))
  const out = [...existing]
  for (const token of incoming) {
    const key = matchKey(token)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(token)
    if (out.length >= limit) break
  }
  return out.slice(0, limit)
}

function matchKey(token: NormalizedToken): string {
  const address = token.address
    ? token.address.startsWith('0x')
      ? token.address.toLowerCase()
      : token.address
    : ''
  return `${token.chain}:${address}:${token.symbol}`
}
