import { chainFromDexScreener } from '../shared/chains'
import { isEvmAddress, isSolanaAddress } from '../shared/address'
import type { NormalizedToken } from '../shared/types'

const LOGO_HOSTS = new Set(['cdn.dexscreener.com', 'assets.coingecko.com', 'coin-images.coingecko.com'])

interface DexPair {
  chainId?: string
  url?: string
  pairAddress?: string
  baseToken?: { address?: string; name?: string; symbol?: string }
  liquidity?: { usd?: number }
  info?: { imageUrl?: string }
}

export function parseDexScreenerSearch(payload: unknown, query: string): NormalizedToken[] {
  if (!payload || typeof payload !== 'object') return []
  const pairs = (payload as { pairs?: unknown }).pairs
  if (!Array.isArray(pairs)) return []

  const needle = query.trim().replace(/^\$+/, '').toLowerCase()
  const addressQuery = isEvmAddress(query) || isSolanaAddress(query)
  const grouped = new Map<string, { token: NormalizedToken; liquidity: number }>()

  for (const pair of pairs) {
    if (!pair || typeof pair !== 'object') continue
    const row = pair as DexPair
    const base = row.baseToken
    if (!base?.address || !base.symbol) continue
    const symbol = base.symbol.replace(/^\$+/, '').toUpperCase()
    const address = base.address
    if (!addressQuery && symbol.toLowerCase() !== needle) continue
    if (addressQuery && !sameQuery(address, query)) continue
    if (!isEvmAddress(address) && !isSolanaAddress(address)) continue

    const chain = row.chainId ? chainFromDexScreener(row.chainId) : null
    if (!chain) continue
    const key = `${chain}:${address.startsWith('0x') ? address.toLowerCase() : address}`
    const liquidity = typeof row.liquidity?.usd === 'number' ? row.liquidity.usd : 0
    const current = grouped.get(key)
    if (current && current.liquidity >= liquidity) continue

    grouped.set(key, {
      liquidity,
      token: {
        symbol,
        name: cleanName(base.name, symbol),
        chain,
        address,
        pairAddress: row.pairAddress,
        dexscreenerUrl: safeDexUrl(row.url),
        logoUrl: safeLogo(row.info?.imageUrl),
        confidence: 'ambiguous',
        source: 'api',
      },
    })
  }

  return [...grouped.values()]
    .sort((a, b) => b.liquidity - a.liquidity)
    .slice(0, 6)
    .map((item) => item.token)
}

function sameQuery(address: string, query: string): boolean {
  if (address.startsWith('0x') || query.startsWith('0x')) return address.toLowerCase() === query.toLowerCase()
  return address === query
}

function cleanName(name: string | undefined, symbol: string): string {
  const value = (name ?? symbol).replace(/\s+/g, ' ').trim().slice(0, 48)
  return value || symbol
}

function safeDexUrl(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.hostname !== 'dexscreener.com') return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

function safeLogo(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !LOGO_HOSTS.has(url.hostname)) return undefined
    return url.toString()
  } catch {
    return undefined
  }
}
