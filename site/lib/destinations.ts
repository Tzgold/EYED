/** Names from src/destinations/registry.ts. Do not add a platform the extension cannot open. */
export const destinations = [
  'Axiom',
  'FOMO',
  'Pump.fun',
  'GMGN',
  'Padre',
  'DexScreener',
  'GeckoTerminal',
  'TradingView',
  'Birdeye',
  'CoinGecko',
  'CoinMarketCap',
  'Binance',
  'Coinbase',
  'Jupiter',
  'Uniswap',
  'A terminal you paste',
] as const

/** Usual-venue charts the extension already builds for these three symbols. */
export const previewCharts = {
  BTC: 'https://www.tradingview.com/chart/?symbol=BINANCE%3ABTCUSDT',
  ETH: 'https://www.tradingview.com/chart/?symbol=BINANCE%3AETHUSDT',
  SOL: 'https://www.tradingview.com/chart/?symbol=BINANCE%3ASOLUSDT',
} as const
