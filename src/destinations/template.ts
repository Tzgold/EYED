import type { NormalizedToken } from '../shared/types'

const PLACEHOLDER = /\{(symbol|address|chain|name|query|coingeckoId)\}/g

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
