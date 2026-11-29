import type { DestinationAdapter } from './types'

export const binance: DestinationAdapter = {
  id: 'binance',
  label: 'Binance',
  blurb: 'Spot market for pairs we recognize. Others open Binance markets.',
  build(token) {
    if (!token.binancePair) return null
    return { url: `https://www.binance.com/en/trade/${token.binancePair}?type=spot`, mode: 'exact' }
  },
  search(token) {
    return `https://www.binance.com/en/markets/spot?search=${encodeURIComponent(token.symbol)}`
  },
}
