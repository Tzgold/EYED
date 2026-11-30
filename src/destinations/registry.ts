import type { DestinationId } from '../shared/types'
import { binance } from './binance'
import { birdeye } from './birdeye'
import { coinbase } from './coinbase'
import { coingecko } from './coingecko'
import { coinmarketcap } from './coinmarketcap'
import { custom } from './custom'
import { dexscreener } from './dexscreener'
import { geckoterminal } from './geckoterminal'
import { jupiter } from './jupiter'
import { tradingview } from './tradingview'
import { axiom, fomo, gmgn, padre, pumpfun } from './terminals'
import { uniswap } from './uniswap'
import type { DestinationAdapter } from './types'

const ADAPTERS: DestinationAdapter[] = [
  axiom,
  fomo,
  pumpfun,
  gmgn,
  padre,
  dexscreener,
  geckoterminal,
  tradingview,
  birdeye,
  coingecko,
  coinmarketcap,
  binance,
  coinbase,
  jupiter,
  uniswap,
  custom,
]

const byId = new Map(ADAPTERS.map((adapter) => [adapter.id, adapter]))

export function listDestinations(): DestinationAdapter[] {
  return ADAPTERS
}

export function getAdapter(id: DestinationId): DestinationAdapter {
  return byId.get(id) ?? dexscreener
}

export function isDestinationId(value: unknown): value is DestinationId {
  return typeof value === 'string' && byId.has(value as DestinationId)
}
