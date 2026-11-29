import type { DestinationAdapter } from './types'

export const coinbase: DestinationAdapter = {
  id: 'coinbase',
  label: 'Coinbase',
  blurb: 'Advanced Trade when the USD pair is known.',
  build(token) {
    if (token.coinbasePair) {
      return { url: `https://www.coinbase.com/advanced-trade/spot/${token.coinbasePair}`, mode: 'exact' }
    }
    if (token.coinbaseSlug) {
      return { url: `https://www.coinbase.com/price/${token.coinbaseSlug}`, mode: 'exact' }
    }
    return null
  },
  search(token) {
    return `https://www.coinbase.com/explore?q=${encodeURIComponent(token.symbol)}`
  },
}
