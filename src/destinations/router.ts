import { equityVenue } from '../detection/filters'
import type { ChainId, DestinationId, NormalizedToken, RouteResult, Settings } from '../shared/types'
import { fomoPerpSlug } from './fomo-markets'
import { getAdapter } from './registry'
import { applyTemplate } from './template'

/**
 * Listed coins open on a TradingView chart. Other tokens open on a DEX chart.
 */
const BINANCE_FIRST = new Set([
  'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'DOGE', 'ADA', 'AVAX', 'DOT', 'LTC', 'BCH',
  'TRX', 'SUI', 'TON', 'NEAR', 'APT', 'ATOM', 'FIL', 'INJ', 'TIA', 'SEI',
  'LINK', 'UNI', 'AAVE', 'ARB', 'OP',
])

export function usualTradingVenue(token: NormalizedToken): DestinationId {
  if (token.tradingViewSymbol && BINANCE_FIRST.has(token.symbol)) return 'tradingview'
  if (token.chain === 'solana' && token.address) return 'birdeye'
  if (token.address || token.dexscreenerUrl) return 'dexscreener'
  if (token.tradingViewSymbol) return 'tradingview'
  if (token.coingeckoId) return 'coingecko'
  return 'dexscreener'
}

export function destinationFor(token: NormalizedToken, settings: Settings): DestinationId {
  const chosen = settings.destinationByChain[token.chain]
  if (chosen) return chosen
  if (settings.useUsualVenue) return usualTradingVenue(token)
  return settings.defaultDestination
}

const TERMINALS = new Set<DestinationId>(['axiom', 'fomo', 'pumpfun', 'gmgn', 'padre', 'custom'])

export function isTerminal(id: DestinationId): boolean {
  return TERMINALS.has(id)
}

/**
 * A ticker with no contract still has a market page on some terminals.
 * The slug is the symbol, so a new stock or perp is not a special case.
 */
export function marketBySymbol(id: DestinationId, symbol: string, settings?: Settings): RouteResult | null {
  const clean = symbol.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (clean.length < 2 || clean.length > 15) return null
  if (id === 'fomo') {
    const slug = fomoPerpSlug(clean)
    if (!slug) return null
    return {
      url: `https://fomo.family/perps/${slug}`,
      mode: 'exact',
      destinationId: 'fomo',
    }
  }
  if (id === 'custom' && settings) {
    const url = applyTemplate(settings.customDestinationTemplate, {
      symbol: clean,
      name: clean,
      chain: 'generic',
      confidence: 'unresolved',
      source: 'unresolved',
    })
    if (!url) return null
    return { url, mode: 'exact', destinationId: 'custom' }
  }
  return null
}

export function routeSearch(symbol: string, settings: Settings): RouteResult {
  const stub: NormalizedToken = {
    symbol,
    name: symbol,
    chain: 'generic',
    confidence: 'unresolved',
    source: 'unresolved',
  }
  const adapter = getAdapter(settings.defaultDestination)
  const search = adapter.search(stub, settings)
  if (search) return { url: search, mode: 'search', destinationId: settings.defaultDestination }
  return routeToken(stub, settings, 'dexscreener')
}

/** A chart URL only. Search pages are never returned. */
export function directChart(token: NormalizedToken, settings: Settings): RouteResult | null {
  const preferred = destinationFor(token, settings)
  const chosen = exactBuild(preferred, token, settings)
  if (chosen) return chosen
  return null
}

/** Chart on the destination the trader chose. FOMO perps count when the token page cannot open. */
export function chosenChart(token: NormalizedToken, settings: Settings): RouteResult | null {
  const chart = directChart(token, settings)
  if (chart) return chart
  if (destinationFor(token, settings) === 'fomo') return marketBySymbol('fomo', token.symbol, settings)
  return null
}

/** Real listed identity when the chosen venue cannot open this asset. Never a ticker search. */
export function listedChart(token: NormalizedToken, settings: Settings): RouteResult | null {
  if (token.address) {
    const dex = exactBuild('dexscreener', token, settings)
    if (dex) return dex
  }
  const tradingView = exactBuild('tradingview', token, settings)
  if (tradingView) return tradingView
  const gecko = exactBuild('coingecko', token, settings)
  if (gecko) return gecko
  const binanceChart = exactBuild('binance', token, settings)
  if (binanceChart) return binanceChart
  return exactBuild('coinbase', token, settings)
}

/** Prefer a pool the chosen terminal can actually open. Never substitutes another site. */
export function firstOpenable(
  tokens: NormalizedToken[],
  settings: Settings,
  chainHint: ChainId | null,
): NormalizedToken | null {
  const openable = tokens.filter((token) => chosenChart(token, settings))
  if (chainHint) {
    const hinted = openable.find((token) => token.chain === chainHint)
    if (hinted) return hinted
  }
  return openable[0] ?? null
}

/** Exchange chart for a stock cashtag when the chosen terminal has no market for it. */
export function stockChart(symbol: string): RouteResult | null {
  const venue = equityVenue(symbol.toUpperCase())
  if (!venue) return null
  return {
    url: `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(venue)}`,
    mode: 'exact',
    destinationId: 'tradingview',
  }
}

function exactBuild(id: DestinationId, token: NormalizedToken, settings: Settings): RouteResult | null {
  try {
    const built = getAdapter(id).build(token, settings)
    if (!built || built.mode !== 'exact') return null
    return { url: built.url, mode: 'exact', destinationId: id }
  } catch {
    return null
  }
}

export function routeToken(
  token: NormalizedToken,
  settings: Settings,
  destinationId?: DestinationId,
): RouteResult {
  const id = destinationId ?? destinationFor(token, settings)
  const adapter = getAdapter(id)
  try {
    const built = adapter.build(token, settings)
    if (built) return { url: built.url, mode: built.mode, destinationId: id }
    const search = adapter.search(token, settings)
    if (search) return { url: search, mode: 'search', destinationId: id }
    const query = token.address || token.symbol
    return {
      url: `https://dexscreener.com/search?q=${encodeURIComponent(query)}`,
      mode: 'fallback',
      destinationId: 'dexscreener',
      reason: `${adapter.label} has no page for this asset.`,
    }
  } catch {
    const query = token.address || token.symbol
    return {
      url: `https://dexscreener.com/search?q=${encodeURIComponent(query)}`,
      mode: 'fallback',
      destinationId: 'dexscreener',
      reason: 'Could not build a destination link.',
    }
  }
}
