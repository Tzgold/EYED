import type { ChainId } from '../shared/types'

const EXPLORERS: Partial<Record<ChainId, (address: string) => string>> = {
  ethereum: (address) => `https://etherscan.io/address/${address}`,
  base: (address) => `https://basescan.org/address/${address}`,
  arbitrum: (address) => `https://arbiscan.io/address/${address}`,
  optimism: (address) => `https://optimistic.etherscan.io/address/${address}`,
  polygon: (address) => `https://polygonscan.com/address/${address}`,
  bnb: (address) => `https://bscscan.com/address/${address}`,
  avalanche: (address) => `https://snowtrace.io/address/${address}`,
  solana: (address) => `https://solscan.io/token/${address}`,
}

export function explorerUrl(chain: ChainId, address: string | undefined): string | null {
  if (!address) return null
  const build = EXPLORERS[chain]
  return build ? build(address) : null
}

export function explorerLabel(chain: ChainId): string {
  switch (chain) {
    case 'solana':
      return 'Solscan'
    case 'ethereum':
      return 'Etherscan'
    case 'base':
      return 'Basescan'
    case 'arbitrum':
      return 'Arbiscan'
    case 'optimism':
      return 'Optimistic Etherscan'
    case 'polygon':
      return 'Polygonscan'
    case 'bnb':
      return 'BscScan'
    case 'avalanche':
      return 'Snowtrace'
    default:
      return 'Explorer'
  }
}
