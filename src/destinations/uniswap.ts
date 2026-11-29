import { UNISWAP_SLUG } from '../shared/chains'
import type { DestinationAdapter } from './types'

export const uniswap: DestinationAdapter = {
  id: 'uniswap',
  label: 'Uniswap',
  blurb: 'Token page on supported EVM chains when a contract is known.',
  build(token) {
    const slug = UNISWAP_SLUG[token.chain]
    if (!slug || !token.address) return null
    return { url: `https://app.uniswap.org/explore/tokens/${slug}/${token.address}`, mode: 'exact' }
  },
  search(token) {
    if (!UNISWAP_SLUG[token.chain]) return null
    return 'https://app.uniswap.org/explore'
  },
}
