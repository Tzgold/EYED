import type { DestinationId, NormalizedToken, Settings } from '../shared/types'

export interface BuiltUrl {
  url: string
  mode: 'exact' | 'search'
}

export interface DestinationAdapter {
  id: DestinationId
  label: string
  blurb: string
  build(token: NormalizedToken, settings: Settings): BuiltUrl | null
  search(token: NormalizedToken, settings: Settings): string | null
}

export function queryOf(token: NormalizedToken): string {
  return token.address || token.symbol
}
