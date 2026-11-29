import { DEXSCREENER_SLUG } from '../shared/chains'
import type { DestinationId, NormalizedToken, RouteResult, Settings } from '../shared/types'
import { getAdapter } from './registry'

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
  return 'dexscreener'
}

export function destinationFor(token: NormalizedToken, settings: Settings): DestinationId {
  const chosen = settings.destinationByChain[token.chain]
  if (chosen) return chosen
  if (settings.useUsualVenue) return usualTradingVenue(token)
  return settings.defaultDestination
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
  if (token.dexscreenerUrl) {
    return { url: token.dexscreenerUrl, mode: 'exact', destinationId: 'dexscreener' }
  }
  const slug = DEXSCREENER_SLUG[token.chain]
  if (slug && token.address) {
    return {
      url: `https://dexscreener.com/${slug}/${token.address}`,
      mode: 'exact',
      destinationId: 'dexscreener',
    }
  }
  if (preferred !== 'tradingview') return exactBuild('tradingview', token, settings)
  return null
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
