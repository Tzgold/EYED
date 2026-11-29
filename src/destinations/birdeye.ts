import { BIRDEYE_SLUG } from '../shared/chains'
import type { DestinationAdapter } from './types'
import { queryOf } from './types'

export const birdeye: DestinationAdapter = {
  id: 'birdeye',
  label: 'Birdeye',
  blurb: 'Multi-chain token page. Solana is the strongest fit.',
  build(token) {
    const slug = BIRDEYE_SLUG[token.chain]
    if (!slug || !token.address) return null
    return { url: `https://birdeye.so/token/${token.address}?chain=${slug}`, mode: 'exact' }
  },
  search(token) {
    return `https://birdeye.so/search?q=${encodeURIComponent(queryOf(token))}`
  },
}
