import { getAdapter } from '../destinations/registry'
import { explorerLabel, explorerUrl } from '../destinations/explorer'
import { directChart, routeToken } from '../destinations/router'
import { CHAIN_LABELS } from '../shared/chains'
import { shortAddress } from '../shared/address'
import { mergeMatches } from '../token/resolve'
import type { NormalizedToken, Resolution, Settings } from '../shared/types'

export interface MenuRow {
  id: string
  label: string
  detail: string
  primary?: boolean
  token?: NormalizedToken
  url?: string
  copyText?: string
  monogram?: string
}

export interface MenuModel {
  title: string
  subtitle: string
  status?: string
  rows: MenuRow[]
}

export function buildMenuModel(args: {
  resolution: Resolution
  settings: Settings
  lookup: 'idle' | 'loading' | 'ready' | 'error'
  extras?: NormalizedToken[]
}): MenuModel {
  const matches = mergeMatches(args.resolution.matches, args.extras ?? [])
  const querying = args.resolution.needsLookup || args.resolution.status === 'unresolved'
  const rows: MenuRow[] = []

  if (args.resolution.status === 'unique' && args.resolution.token && args.settings.quickMenu) {
    const token = args.resolution.token
    const route = directChart(token, args.settings) ?? routeToken(token, args.settings)
    const label = getAdapter(route.destinationId).label
    rows.push({
      id: 'open',
      label: route.mode === 'exact' ? `Open chart on ${label}` : `Open on ${label}`,
      detail: route.reason ?? tokenLine(token),
      token,
      primary: true,
      monogram: monogram(token.symbol),
    })
    if (token.address) {
      rows.push({
        id: 'copy',
        label: 'Copy contract',
        detail: shortAddress(token.address),
        copyText: token.address,
      })
    }
    const explorer = explorerUrl(token.chain, token.address)
    if (explorer) {
      rows.push({
        id: 'explorer',
        label: `View on ${explorerLabel(token.chain)}`,
        detail: CHAIN_LABELS[token.chain],
        url: explorer,
      })
    }
    if (token.coingeckoId) {
      rows.push({
        id: 'info',
        label: 'Token info',
        detail: 'CoinGecko',
        url: `https://www.coingecko.com/en/coins/${token.coingeckoId}`,
      })
    }
    return {
      title: token.name,
      subtitle: `${token.symbol} · ${CHAIN_LABELS[token.chain]}`,
      rows,
    }
  }

  for (const [index, token] of matches.entries()) {
    rows.push({
      id: `match-${index}`,
      label: token.name,
      detail: tokenLine(token),
      token,
      primary: index === 0,
      monogram: monogram(token.symbol),
    })
  }

  let status: string | undefined
  if (querying && args.lookup === 'loading') status = 'Finding the chart…'
  else if (querying && args.lookup === 'error') status = 'Could not reach the chart lookup.'
  else if (matches.length === 0) status = `No chart for ${displayQuery(args.resolution.query)}.`

  return {
    title: displayQuery(args.resolution.query),
    subtitle: args.resolution.status === 'ambiguous' ? 'Several matches. Pick one.' : 'Unresolved ticker',
    status,
    rows,
  }
}

function tokenLine(token: NormalizedToken): string {
  const parts = [token.symbol, CHAIN_LABELS[token.chain]]
  if (token.address) parts.push(shortAddress(token.address))
  return parts.join(' · ')
}

function displayQuery(query: string): string {
  if (query.startsWith('0x') || query.length > 20) return shortAddress(query)
  return query.startsWith('$') ? query : `$${query}`
}

function monogram(symbol: string): string {
  return (symbol.replace('$', '').slice(0, 1) || '?').toUpperCase()
}
