import type { DestinationAdapter } from './types'

const WRAPPED_SOL = 'So11111111111111111111111111111111111111112'

export const jupiter: DestinationAdapter = {
  id: 'jupiter',
  label: 'Jupiter',
  blurb: 'Solana swaps. Other chains fall back to DexScreener search.',
  build(token) {
    if (token.chain !== 'solana' || !token.address) return null
    if (token.address === WRAPPED_SOL) return { url: 'https://jup.ag/swap/SOL-USDC', mode: 'exact' }
    return { url: `https://jup.ag/swap/SOL-${token.address}`, mode: 'exact' }
  },
  search() {
    return null
  },
}
