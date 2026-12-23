import { getAdapter } from '../destinations/registry'
import { explorerLabel, explorerUrl } from '../destinations/explorer'
import { chosenChart, destinationFor, listedChart, marketBySymbol, routeToken } from '../destinations/router'
import { CHAIN_LABELS } from '../shared/chains'
import { shortAddress } from '../shared/address'
import { catalogBySymbol } from '../token/catalog'
import { mergeMatches, recordToToken } from '../token/resolve'
import type { DestinationId, NormalizedToken, Resolution, Settings } from '../shared/types'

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
    const route = chosenChart(token, args.settings) ?? routeToken(token, args.settings)
    const label = getAdapter(route.destinationId).label
    rows.push({
      id: 'open',
      label: `Open on ${label}`,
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

export function buildElsewhereModel(token: NormalizedToken, settings: Settings): MenuModel {
  const chosen = destinationFor(token, settings)
  const chosenLabel = getAdapter(chosen).label
  const rows: MenuRow[] = []
  const seen = new Set<string>()

  const add = (row: MenuRow) => {
    if (!row.url || seen.has(row.url)) return
    seen.add(row.url)
    rows.push(row)
  }

  for (const record of catalogBySymbol(token.symbol)) {
    const match = recordToToken(record, 'catalog')
    if (match.chain === token.chain && match.address === token.address) continue
    const chart = chartOnChosen(match, settings)
    if (!chart) continue
    add({
      id: `chain-${match.chain}-${match.address ?? 'native'}`,
      label: `Open ${CHAIN_LABELS[match.chain]} on ${chosenLabel}`,
      detail: tokenLine(match),
      token: match,
      url: chart.url,
      monogram: monogram(match.symbol),
    })
  }

  const fomo = chosen === 'fomo' ? null : marketBySymbol('fomo', token.symbol, settings)
  if (fomo) {
    add({
      id: 'fomo',
      label: 'Open the chart on FOMO',
      detail: token.symbol,
      token,
      url: fomo.url,
      monogram: monogram(token.symbol),
    })
  }

  const listed = listedChart(token, settings)
  if (listed && listed.destinationId !== chosen) {
    add({
      id: 'listed',
      label: `Open on ${getAdapter(listed.destinationId).label}`,
      detail: tokenLine(token),
      token,
      url: listed.url,
      primary: rows.length === 0,
      monogram: monogram(token.symbol),
    })
  }

  if (rows[0]) rows[0].primary = true

  return {
    title: token.name,
    subtitle: `${token.symbol} is not listed on ${chosenLabel}`,
    status: 'Open it somewhere else?',
    rows,
  }
}

export function chartOnChosen(token: NormalizedToken, settings: Settings): { url: string; destinationId: DestinationId } | null {
  return chosenChart(token, settings)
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
