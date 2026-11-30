import type { ChainId } from './types'

export const CHAIN_LABELS: Record<ChainId, string> = {
  bitcoin: 'Bitcoin',
  ethereum: 'Ethereum',
  solana: 'Solana',
  bnb: 'BNB Chain',
  base: 'Base',
  arbitrum: 'Arbitrum',
  optimism: 'Optimism',
  polygon: 'Polygon',
  avalanche: 'Avalanche',
  sui: 'Sui',
  ton: 'TON',
  tron: 'Tron',
  near: 'NEAR',
  aptos: 'Aptos',
  cardano: 'Cardano',
  xrp: 'XRP Ledger',
  dogecoin: 'Dogecoin',
  polkadot: 'Polkadot',
  litecoin: 'Litecoin',
  cosmos: 'Cosmos',
  filecoin: 'Filecoin',
  sei: 'Sei',
  generic: 'Multi-chain',
}

/** Chains a trader is likely to pin to a destination. */
export const ROUTABLE_CHAINS: ChainId[] = [
  'bitcoin',
  'ethereum',
  'solana',
  'bnb',
  'base',
  'arbitrum',
  'optimism',
  'polygon',
  'avalanche',
]

export const EVM_CHAINS: ChainId[] = [
  'ethereum',
  'bnb',
  'base',
  'arbitrum',
  'optimism',
  'polygon',
  'avalanche',
]

export const DEXSCREENER_SLUG: Partial<Record<ChainId, string>> = {
  ethereum: 'ethereum',
  solana: 'solana',
  bnb: 'bsc',
  base: 'base',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  polygon: 'polygon',
  avalanche: 'avalanche',
  sui: 'sui',
  ton: 'ton',
  tron: 'tron',
}

export const GECKOTERMINAL_SLUG: Partial<Record<ChainId, string>> = {
  ethereum: 'eth',
  solana: 'solana',
  bnb: 'bsc',
  base: 'base',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  polygon: 'polygon_pos',
  avalanche: 'avax',
  ton: 'ton',
  tron: 'tron',
}

export const BIRDEYE_SLUG: Partial<Record<ChainId, string>> = {
  solana: 'solana',
  ethereum: 'ethereum',
  bnb: 'bsc',
  base: 'base',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  polygon: 'polygon',
  avalanche: 'avalanche',
  sui: 'sui',
}

export const UNISWAP_SLUG: Partial<Record<ChainId, string>> = {
  ethereum: 'ethereum',
  base: 'base',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  polygon: 'polygon',
  bnb: 'bnb',
  avalanche: 'avalanche',
}

const DEXSCREENER_CHAIN: Record<string, ChainId> = {
  ethereum: 'ethereum',
  solana: 'solana',
  bsc: 'bnb',
  base: 'base',
  arbitrum: 'arbitrum',
  optimism: 'optimism',
  polygon: 'polygon',
  avalanche: 'avalanche',
  sui: 'sui',
  ton: 'ton',
  tron: 'tron',
}

export function chainFromDexScreener(chainId: string): ChainId | null {
  return DEXSCREENER_CHAIN[chainId] ?? null
}

const CHAIN_PATTERNS: Array<[RegExp, ChainId]> = [
  [/\bsolana\b/i, 'solana'],
  [/\bethereum\b|\berc-?20\b/i, 'ethereum'],
  [/\bbnb(?:\s*chain)?\b|\bbsc\b|\bbinance\s+smart\s+chain\b/i, 'bnb'],
  [/\bbase\s+chain\b|\bon\s+base\b/i, 'base'],
  [/\barbitrum\b/i, 'arbitrum'],
  [/\boptimism\b/i, 'optimism'],
  [/\bpolygon\b/i, 'polygon'],
  [/\bavalanche\b|\bavax\s+chain\b/i, 'avalanche'],
  [/\bbitcoin\b/i, 'bitcoin'],
  [/\bdogecoin\b/i, 'dogecoin'],
  [/\btron\b/i, 'tron'],
  [/\btoncoin\b|\bon\s+ton\b/i, 'ton'],
  [/\bsui\s+network\b|\bon\s+sui\b/i, 'sui'],
]

/** One clear chain mention wins. Mixed mentions stay unknown so we do not guess. */
export function detectChain(text: string): ChainId | null {
  const found = new Set<ChainId>()
  for (const [pattern, chain] of CHAIN_PATTERNS) {
    if (pattern.test(text)) found.add(chain)
  }
  if (found.size !== 1) return null
  return [...found][0] ?? null
}

const CRYPTO_CONTEXT =
  /\b(crypto|cryptocurrency|tokens?|coins?|memecoins?|meme\s+coins?|airdrop|blockchain|defi|dex|wallet|contract|mint|coingecko|coinmarketcap|dexscreener|birdeye|bullish|bearish|market\s?cap|mcap|ticker)\b/i

export function hasCryptoContext(text: string): boolean {
  return CRYPTO_CONTEXT.test(text) || detectChain(text) !== null
}

export function isEvmChain(chain: ChainId): boolean {
  return EVM_CHAINS.includes(chain)
}
