export type ChainId =
  | 'bitcoin'
  | 'ethereum'
  | 'solana'
  | 'bnb'
  | 'base'
  | 'arbitrum'
  | 'optimism'
  | 'polygon'
  | 'avalanche'
  | 'sui'
  | 'ton'
  | 'tron'
  | 'near'
  | 'aptos'
  | 'cardano'
  | 'xrp'
  | 'dogecoin'
  | 'polkadot'
  | 'litecoin'
  | 'cosmos'
  | 'filecoin'
  | 'sei'
  | 'generic'

export type DestinationId =
  | 'dexscreener'
  | 'geckoterminal'
  | 'tradingview'
  | 'birdeye'
  | 'coingecko'
  | 'coinmarketcap'
  | 'binance'
  | 'coinbase'
  | 'jupiter'
  | 'uniswap'
  | 'axiom'
  | 'fomo'
  | 'pumpfun'
  | 'gmgn'
  | 'padre'
  | 'custom'

export type Confidence = 'exact' | 'high' | 'context' | 'ambiguous' | 'unresolved'

export type TokenSource = 'address' | 'catalog' | 'context' | 'custom' | 'api' | 'unresolved'

export interface TokenRecord {
  id: string
  symbol: string
  name: string
  chain: ChainId
  address?: string
  coingeckoId?: string
  cmcSlug?: string
  coinbaseSlug?: string
  tradingViewSymbol?: string
  binancePair?: string
  coinbasePair?: string
  /** Safe to mark without a dollar sign. Common words stay false. */
  bareSafe?: boolean
}

export interface NormalizedToken {
  symbol: string
  name: string
  chain: ChainId
  address?: string
  pairAddress?: string
  coingeckoId?: string
  cmcSlug?: string
  coinbaseSlug?: string
  tradingViewSymbol?: string
  binancePair?: string
  coinbasePair?: string
  dexscreenerUrl?: string
  logoUrl?: string
  confidence: Confidence
  source: TokenSource
}

export interface CustomTicker {
  symbol: string
  name?: string
  chain?: ChainId
  address?: string
}

export interface Settings {
  enabled: boolean
  detectDollarTickers: boolean
  detectBareTickers: boolean
  detectAddresses: boolean
  iconVisibility: 'always' | 'hover'
  iconSize: 'sm' | 'md'
  openInNewTab: boolean
  quickMenu: boolean
  defaultDestination: DestinationId
  /** When true, a chain without its own choice opens the usual trading venue. */
  useUsualVenue: boolean
  destinationByChain: Partial<Record<ChainId, DestinationId>>
  hiddenSymbols: string[]
  customTickers: CustomTicker[]
  customDestinationTemplate: string
}

export interface RecentToken {
  symbol: string
  name: string
  chain: ChainId
  address?: string
  coingeckoId?: string
  cmcSlug?: string
  coinbaseSlug?: string
  tradingViewSymbol?: string
  binancePair?: string
  coinbasePair?: string
  seenAt: number
}

export interface Candidate {
  kind: 'ticker' | 'address'
  start: number
  end: number
  /** Exact page text to wrap, including the dollar sign when present. */
  text: string
  symbol: string
  address?: string
  addressStyle?: 'evm' | 'solana'
  chainHint: ChainId | null
}

export interface Resolution {
  status: 'unique' | 'ambiguous' | 'unresolved'
  query: string
  token?: NormalizedToken
  matches: NormalizedToken[]
  /** Ask DexScreener only after a click, and only when the local result is incomplete. */
  needsLookup: boolean
}

export interface RouteResult {
  url: string
  mode: 'exact' | 'search' | 'fallback'
  destinationId: DestinationId
  reason?: string
}
