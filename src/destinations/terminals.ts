import type { ChainId, NormalizedToken } from '../shared/types'
import type { BuiltUrl, DestinationAdapter } from './types'

const FOMO_SLUG: Partial<Record<ChainId, string>> = {
  solana: 'solana',
  bnb: 'bnb',
}

const GMGN_SLUG: Partial<Record<ChainId, string>> = {
  solana: 'sol',
  ethereum: 'eth',
  base: 'base',
  bnb: 'bsc',
}

function mint(token: NormalizedToken, chains: Partial<Record<ChainId, string>>): { address: string; slug: string } | null {
  const slug = chains[token.chain]
  if (!slug || !token.address) return null
  return { address: token.address, slug }
}

export const axiom: DestinationAdapter = {
  id: 'axiom',
  label: 'Axiom',
  blurb: 'Opens the Solana trade page for any coin we can match.',
  build(token): BuiltUrl | null {
    if (token.chain !== 'solana' || !token.address) return null
    return { url: `https://axiom.trade/t/${token.address}`, mode: 'exact' }
  },
  search: () => null,
}

export const fomo: DestinationAdapter = {
  id: 'fomo',
  label: 'FOMO',
  blurb: 'Solana and BNB coins open the token page. Any other ticker opens the perp market.',
  build(token): BuiltUrl | null {
    const found = mint(token, FOMO_SLUG)
    if (!found) return null
    return { url: `https://fomo.family/tokens/${found.slug}/${found.address}`, mode: 'exact' }
  },
  search: () => null,
}

export const pumpfun: DestinationAdapter = {
  id: 'pumpfun',
  label: 'Pump.fun',
  blurb: 'Any Solana coin with a contract opens the buy and sell page.',
  build(token): BuiltUrl | null {
    if (token.chain !== 'solana' || !token.address) return null
    return { url: `https://pump.fun/coin/${token.address}`, mode: 'exact' }
  },
  search: () => null,
}

export const gmgn: DestinationAdapter = {
  id: 'gmgn',
  label: 'GMGN',
  blurb: 'Any matched coin on Solana, Ethereum, Base, or BNB Chain.',
  build(token): BuiltUrl | null {
    const found = mint(token, GMGN_SLUG)
    if (!found) return null
    return { url: `https://gmgn.ai/${found.slug}/token/${found.address}`, mode: 'exact' }
  },
  search: () => null,
}

export const padre: DestinationAdapter = {
  id: 'padre',
  label: 'Padre',
  blurb: 'Any Solana coin with a contract opens the trade screen.',
  build(token): BuiltUrl | null {
    if (token.chain !== 'solana' || !token.address) return null
    return { url: `https://trade.padre.gg/trade/solana/${token.address}`, mode: 'exact' }
  },
  search: () => null,
}
