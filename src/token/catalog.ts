import type { ChainId, TokenRecord } from '../shared/types'

interface Draft {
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
  bareSafe?: boolean
}

function cex(symbol: string, coinbase = false): Pick<Draft, 'tradingViewSymbol' | 'binancePair' | 'coinbasePair'> {
  return {
    tradingViewSymbol: `BINANCE:${symbol}USDT`,
    binancePair: `${symbol}_USDT`,
    ...(coinbase ? { coinbasePair: `${symbol}-USD` } : {}),
  }
}

/**
 * Local token book. Contract addresses were checked against DexScreener token
 * profiles. Assets without a single canonical contract stay address-free so
 * the router searches instead of inventing a market.
 */
const DRAFTS: Draft[] = [
  { symbol: 'BTC', name: 'Bitcoin', chain: 'bitcoin', coingeckoId: 'bitcoin', cmcSlug: 'bitcoin', coinbaseSlug: 'bitcoin', bareSafe: true, ...cex('BTC', true) },
  { symbol: 'ETH', name: 'Ethereum', chain: 'ethereum', coingeckoId: 'ethereum', cmcSlug: 'ethereum', coinbaseSlug: 'ethereum', bareSafe: true, ...cex('ETH', true) },
  { symbol: 'SOL', name: 'Solana', chain: 'solana', address: 'So11111111111111111111111111111111111111112', coingeckoId: 'solana', cmcSlug: 'solana', coinbaseSlug: 'solana', bareSafe: true, ...cex('SOL', true) },
  { symbol: 'BNB', name: 'BNB', chain: 'bnb', coingeckoId: 'binancecoin', cmcSlug: 'bnb', bareSafe: true, ...cex('BNB') },
  { symbol: 'XRP', name: 'XRP', chain: 'xrp', coingeckoId: 'ripple', cmcSlug: 'xrp', bareSafe: true, ...cex('XRP') },
  { symbol: 'DOGE', name: 'Dogecoin', chain: 'dogecoin', coingeckoId: 'dogecoin', cmcSlug: 'dogecoin', coinbaseSlug: 'dogecoin', bareSafe: true, ...cex('DOGE', true) },
  { symbol: 'ADA', name: 'Cardano', chain: 'cardano', coingeckoId: 'cardano', cmcSlug: 'cardano', bareSafe: true, ...cex('ADA') },
  { symbol: 'AVAX', name: 'Avalanche', chain: 'avalanche', coingeckoId: 'avalanche-2', cmcSlug: 'avalanche', bareSafe: true, ...cex('AVAX') },
  { symbol: 'DOT', name: 'Polkadot', chain: 'polkadot', coingeckoId: 'polkadot', cmcSlug: 'polkadot', ...cex('DOT') },
  { symbol: 'LTC', name: 'Litecoin', chain: 'litecoin', coingeckoId: 'litecoin', cmcSlug: 'litecoin', coinbaseSlug: 'litecoin', bareSafe: true, ...cex('LTC', true) },
  { symbol: 'BCH', name: 'Bitcoin Cash', chain: 'generic', coingeckoId: 'bitcoin-cash', cmcSlug: 'bitcoin-cash', bareSafe: true, ...cex('BCH') },
  { symbol: 'TRX', name: 'TRON', chain: 'tron', coingeckoId: 'tron', cmcSlug: 'tron', bareSafe: true, ...cex('TRX') },
  { symbol: 'SUI', name: 'Sui', chain: 'sui', coingeckoId: 'sui', cmcSlug: 'sui', bareSafe: true, ...cex('SUI') },
  { symbol: 'TON', name: 'Toncoin', chain: 'ton', coingeckoId: 'the-open-network', cmcSlug: 'toncoin', ...cex('TON') },
  { symbol: 'NEAR', name: 'NEAR', chain: 'near', coingeckoId: 'near', cmcSlug: 'near-protocol', ...cex('NEAR') },
  { symbol: 'APT', name: 'Aptos', chain: 'aptos', coingeckoId: 'aptos', cmcSlug: 'aptos', ...cex('APT') },
  { symbol: 'ATOM', name: 'Cosmos', chain: 'cosmos', coingeckoId: 'cosmos', cmcSlug: 'cosmos', ...cex('ATOM') },
  { symbol: 'FIL', name: 'Filecoin', chain: 'filecoin', coingeckoId: 'filecoin', cmcSlug: 'filecoin', bareSafe: true, ...cex('FIL') },
  { symbol: 'INJ', name: 'Injective', chain: 'generic', coingeckoId: 'injective-protocol', bareSafe: true, ...cex('INJ') },
  { symbol: 'TIA', name: 'Celestia', chain: 'generic', coingeckoId: 'celestia', bareSafe: true, ...cex('TIA') },
  { symbol: 'SEI', name: 'Sei', chain: 'sei', coingeckoId: 'sei-network', bareSafe: true, ...cex('SEI') },
  { symbol: 'HYPE', name: 'Hyperliquid', chain: 'generic', coingeckoId: 'hyperliquid', bareSafe: true },
  { symbol: 'ZEC', name: 'Zcash', chain: 'generic', coingeckoId: 'zcash', bareSafe: true, ...cex('ZEC') },
  { symbol: 'LINK', name: 'Chainlink', chain: 'ethereum', address: '0x514910771af9ca656af840dff83e8264ecf986ca', coingeckoId: 'chainlink', cmcSlug: 'chainlink', ...cex('LINK') },
  { symbol: 'UNI', name: 'Uniswap', chain: 'ethereum', address: '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984', coingeckoId: 'uniswap', cmcSlug: 'uniswap', ...cex('UNI') },
  { symbol: 'AAVE', name: 'Aave', chain: 'ethereum', address: '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9', coingeckoId: 'aave', cmcSlug: 'aave', ...cex('AAVE') },
  { symbol: 'SHIB', name: 'Shiba Inu', chain: 'ethereum', address: '0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce', coingeckoId: 'shiba-inu', cmcSlug: 'shiba-inu', bareSafe: true, ...cex('SHIB') },
  { symbol: 'PEPE', name: 'Pepe', chain: 'ethereum', address: '0x6982508145454ce325ddbe47a25d4ec3d2311933', coingeckoId: 'pepe', cmcSlug: 'pepe', bareSafe: true, ...cex('PEPE') },
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', chain: 'ethereum', address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', coingeckoId: 'wrapped-bitcoin', bareSafe: true },
  { symbol: 'WETH', name: 'Wrapped Ether', chain: 'ethereum', address: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', coingeckoId: 'weth', bareSafe: true },
  { symbol: 'DAI', name: 'Dai', chain: 'ethereum', address: '0x6b175474e89094c44da98b954eedeac495271d0f', coingeckoId: 'dai' },
  { symbol: 'ARB', name: 'Arbitrum', chain: 'arbitrum', address: '0x912ce59144191c1204e64559fe8253a0e49e6548', coingeckoId: 'arbitrum', ...cex('ARB') },
  { symbol: 'OP', name: 'Optimism', chain: 'optimism', address: '0x4200000000000000000000000000000000000042', coingeckoId: 'optimism', ...cex('OP') },
  { symbol: 'RNDR', name: 'Render', chain: 'ethereum', address: '0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24', coingeckoId: 'render-token', bareSafe: true },
  { symbol: 'ONDO', name: 'Ondo', chain: 'ethereum', address: '0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3', coingeckoId: 'ondo-finance', bareSafe: true },
  { symbol: 'ENA', name: 'Ethena', chain: 'ethereum', address: '0x57e114b691db790c35207b2e685d4a43181e6061', coingeckoId: 'ethena' },
  { symbol: 'PENDLE', name: 'Pendle', chain: 'ethereum', address: '0x808507121b80c02388fad14726482e061b8da827', coingeckoId: 'pendle', bareSafe: true },
  { symbol: 'AERO', name: 'Aerodrome', chain: 'base', address: '0x940181a94a35a4569e4529a3cdfb74e38fd98631' },
  { symbol: 'BRETT', name: 'Brett', chain: 'base', address: '0x532f27101965dd16442e59d40670faf5ebb142e4' },
  { symbol: 'DEGEN', name: 'Degen', chain: 'base', address: '0x4ed4e862860bed51a9570b96d89af5e1b0efefed' },
  { symbol: 'BONK', name: 'Bonk', chain: 'solana', address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', coingeckoId: 'bonk', bareSafe: true, ...cex('BONK') },
  { symbol: 'WIF', name: 'dogwifhat', chain: 'solana', address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', coingeckoId: 'dogwifcoin', bareSafe: true, ...cex('WIF') },
  { symbol: 'JUP', name: 'Jupiter', chain: 'solana', address: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', coingeckoId: 'jupiter-exchange-solana', bareSafe: true, ...cex('JUP') },
  { symbol: 'RAY', name: 'Raydium', chain: 'solana', address: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R', coingeckoId: 'raydium', bareSafe: true },
  { symbol: 'PYTH', name: 'Pyth', chain: 'solana', address: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3', coingeckoId: 'pyth-network', bareSafe: true },
  { symbol: 'JTO', name: 'Jito', chain: 'solana', address: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL', bareSafe: true },
  { symbol: 'POPCAT', name: 'Popcat', chain: 'solana', address: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr', bareSafe: true },
  { symbol: 'MEW', name: 'cat in a dogs world', chain: 'solana', address: 'MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5' },
  { symbol: 'BOME', name: 'Book of Meme', chain: 'solana', address: 'ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82', bareSafe: true },
  { symbol: 'USDC', name: 'USD Coin', chain: 'ethereum', address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', coingeckoId: 'usd-coin', cmcSlug: 'usd-coin', bareSafe: true },
  { symbol: 'USDC', name: 'USD Coin', chain: 'solana', address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', coingeckoId: 'usd-coin', cmcSlug: 'usd-coin', bareSafe: true },
  { symbol: 'USDC', name: 'USD Coin', chain: 'base', address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', coingeckoId: 'usd-coin', cmcSlug: 'usd-coin', bareSafe: true },
  { symbol: 'USDC', name: 'USD Coin', chain: 'arbitrum', address: '0xaf88d065e77c8cc2239327c5edb3a432268e5831', coingeckoId: 'usd-coin', cmcSlug: 'usd-coin', bareSafe: true },
  { symbol: 'USDC', name: 'USD Coin', chain: 'bnb', address: '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d', coingeckoId: 'usd-coin', cmcSlug: 'usd-coin', bareSafe: true },
  { symbol: 'USDT', name: 'Tether', chain: 'ethereum', address: '0xdac17f958d2ee523a2206206994597c13d831ec7', coingeckoId: 'tether', cmcSlug: 'tether', bareSafe: true },
  { symbol: 'USDT', name: 'Tether', chain: 'solana', address: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', coingeckoId: 'tether', cmcSlug: 'tether', bareSafe: true },
]

export const TOKEN_CATALOG: TokenRecord[] = DRAFTS.map((draft) => ({
  ...draft,
  id: `${draft.symbol}:${draft.chain}:${draft.address ?? 'native'}`,
}))

const bySymbol = new Map<string, TokenRecord[]>()
for (const token of TOKEN_CATALOG) {
  const list = bySymbol.get(token.symbol) ?? []
  list.push(token)
  bySymbol.set(token.symbol, list)
}

/** Spoken names that clearly mean one catalog asset. */
const ALIASES: Record<string, string> = {
  BITCOIN: 'BTC',
  ETHEREUM: 'ETH',
  SOLANA: 'SOL',
  DOGECOIN: 'DOGE',
}

/** Longer phrases first so "Bitcoin Cash" is not read as "Bitcoin". */
export const COIN_NAMES: ReadonlyArray<readonly [string, string]> = [
  ['bitcoin cash', 'BCH'],
  ['shiba inu', 'SHIB'],
  ['bitcoin', 'BTC'],
  ['ethereum', 'ETH'],
  ['solana', 'SOL'],
  ['dogecoin', 'DOGE'],
  ['cardano', 'ADA'],
  ['avalanche', 'AVAX'],
  ['polkadot', 'DOT'],
  ['litecoin', 'LTC'],
  ['chainlink', 'LINK'],
  ['toncoin', 'TON'],
  ['filecoin', 'FIL'],
  ['arbitrum', 'ARB'],
  ['hyperliquid', 'HYPE'],
  ['zcash', 'ZEC'],
]

export function catalogBySymbol(symbol: string): TokenRecord[] {
  return bySymbol.get(symbol) ?? []
}

export function isKnownSymbol(symbol: string): boolean {
  return bySymbol.has(symbol) || ALIASES[symbol] !== undefined
}

export function canonicalSymbol(symbol: string): string {
  return ALIASES[symbol] ?? symbol
}

export function isBareSafe(symbol: string): boolean {
  return catalogBySymbol(symbol).some((token) => token.bareSafe)
}
