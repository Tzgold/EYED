import { DEXSCREENER_SLUG } from '../shared/chains'
import type { DestinationAdapter } from './types'
import { queryOf } from './types'

export const dexscreener: DestinationAdapter = {
  id: 'dexscreener',
  label: 'DexScreener',
  blurb: 'Token charts across chains. Uses the contract when we have one.',
  build(token) {
    if (token.dexscreenerUrl) return { url: token.dexscreenerUrl, mode: 'exact' }
    const slug = DEXSCREENER_SLUG[token.chain]
    if (!slug || !token.address) return null
    return { url: `https://dexscreener.com/${slug}/${token.address}`, mode: 'exact' }
  },
  search(token) {
    return `https://dexscreener.com/search?q=${encodeURIComponent(queryOf(token))}`
  },
}
