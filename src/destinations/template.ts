import { isEvmAddress, isSolanaAddress } from '../shared/address'
import type { NormalizedToken } from '../shared/types'

const PLACEHOLDER = /\{(symbol|address|chain|name|query|coingeckoId)\}/g
const ADDRESS = /0x[a-fA-F0-9]{40}|[1-9A-HJ-NP-Za-km-z]{32,44}/g

/** Turn a pasted coin link into a template by swapping its contract for {address}. */
export function templateFromPaste(input: string): string {
  const trimmed = input.trim()
  const hasPlaceholder = PLACEHOLDER.test(trimmed)
  PLACEHOLDER.lastIndex = 0
  if (!trimmed.startsWith('https://') || hasPlaceholder) return trimmed
  const hits = [...trimmed.matchAll(ADDRESS)].filter((hit) => isEvmAddress(hit[0]) || isSolanaAddress(hit[0]))
  const last = hits.at(-1)
  if (!last || last.index === undefined) return trimmed
  return `${trimmed.slice(0, last.index)}{address}${trimmed.slice(last.index + last[0].length)}`
}

export function applyTemplate(template: string, token: NormalizedToken): string | null {
  const trimmed = template.trim()
  if (!trimmed || trimmed.length > 500) return null
  if (/javascript:|data:|file:/i.test(trimmed)) return null
  if (/[<>]/.test(trimmed)) return null
  if (trimmed.includes('{address}') && !token.address) return null
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:') return null

  const values: Record<string, string> = {
    symbol: token.symbol,
    address: token.address ?? '',
    chain: token.chain,
    name: token.name,
    query: token.address || token.symbol,
    coingeckoId: token.coingeckoId ?? '',
  }
  const filled = trimmed.replace(PLACEHOLDER, (_match, key: string) => encodeURIComponent(values[key] ?? ''))
  if (/\{[a-zA-Z]+\}/.test(filled)) return null
  try {
    const url = new URL(filled)
    if (url.protocol !== 'https:') return null
    if (url.username || url.password) return null
    return url.toString()
  } catch {
    return null
  }
}
