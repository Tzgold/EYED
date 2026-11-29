import type { DestinationAdapter } from './types'

export const tradingview: DestinationAdapter = {
  id: 'tradingview',
  label: 'TradingView',
  blurb: 'Chart for a known exchange pair. Unknown pairs open symbol search.',
  build(token) {
    if (!token.tradingViewSymbol) return null
    return {
      url: `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(token.tradingViewSymbol)}`,
      mode: 'exact',
    }
  },
  search(token) {
    return `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(token.symbol)}`
  },
}
