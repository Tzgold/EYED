import type { ChainId } from './types'

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]+$/

export function isEvmAddress(value: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(value)
}

export function isSolanaAddress(value: string): boolean {
  if (!BASE58.test(value) || value.length < 43 || value.length > 44) return false
  if (!/\d/.test(value)) return false
  return new Set(value).size >= 8
}

export function addressStyle(value: string): 'evm' | 'solana' | null {
  if (isEvmAddress(value)) return 'evm'
  if (isSolanaAddress(value)) return 'solana'
  return null
}

export function sameAddress(a: string, b: string): boolean {
  if (a.startsWith('0x') || b.startsWith('0x')) return a.toLowerCase() === b.toLowerCase()
  return a === b
}

export function shortAddress(address: string): string {
  if (address.length < 12) return address
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

export function addressKey(address: string | undefined): string {
  if (!address) return ''
  return address.startsWith('0x') ? address.toLowerCase() : address
}

export function chainFitsAddress(chain: ChainId, style: 'evm' | 'solana'): boolean {
  if (style === 'solana') return chain === 'solana'
  return (
    chain === 'ethereum' ||
    chain === 'bnb' ||
    chain === 'base' ||
    chain === 'arbitrum' ||
    chain === 'optimism' ||
    chain === 'polygon' ||
    chain === 'avalanche'
  )
}
