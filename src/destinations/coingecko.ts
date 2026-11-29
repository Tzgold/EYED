import type { DestinationAdapter } from './types'

export const coingecko: DestinationAdapter = {
  id: 'coingecko',
  label: 'CoinGecko',
  blurb: 'Token profile when the asset is in the local book.',
  build(token) {
    if (!token.coingeckoId) return null
    return { url: `https://www.coingecko.com/en/coins/${token.coingeckoId}`, mode: 'exact' }
  },
  search(token) {
    return `https://www.coingecko.com/en/search?query=${encodeURIComponent(token.symbol)}`
  },
}
