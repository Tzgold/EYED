import type { DestinationAdapter } from './types'

export const coinmarketcap: DestinationAdapter = {
  id: 'coinmarketcap',
  label: 'CoinMarketCap',
  blurb: 'Asset page when we know the slug. Otherwise search.',
  build(token) {
    if (!token.cmcSlug) return null
    return { url: `https://coinmarketcap.com/currencies/${token.cmcSlug}/`, mode: 'exact' }
  },
  search(token) {
    return `https://coinmarketcap.com/search/?q=${encodeURIComponent(token.symbol)}`
  },
}
