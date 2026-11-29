import { GECKOTERMINAL_SLUG } from '../shared/chains'
import type { DestinationAdapter } from './types'
import { queryOf } from './types'

export const geckoterminal: DestinationAdapter = {
  id: 'geckoterminal',
  label: 'GeckoTerminal',
  blurb: 'On-chain pools. Opens the token page when the chain and contract are known.',
  build(token) {
    const slug = GECKOTERMINAL_SLUG[token.chain]
    if (!slug || !token.address) return null
    return { url: `https://www.geckoterminal.com/${slug}/tokens/${token.address}`, mode: 'exact' }
  },
  search(token) {
    return `https://www.geckoterminal.com/search?query=${encodeURIComponent(queryOf(token))}`
  },
}
