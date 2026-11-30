import { describe, expect, it } from 'vitest'
import { isAllowedDestination } from '../src/destinations/allowlist'
import { applyTemplate, templateFromPaste } from '../src/destinations/template'
import { directChart, firstOpenable, marketBySymbol, routeSearch, routeToken } from '../src/destinations/router'
import { resolveSymbol } from '../src/token/resolve'
import { DEFAULT_SETTINGS } from '../src/shared/settings'
import type { NormalizedToken, Settings } from '../src/shared/types'

function token(symbol: string, chain: NormalizedToken['chain'] | null = null): NormalizedToken {
  const resolved = resolveSymbol(symbol, chain)
  const match = resolved.token ?? resolved.matches[0]
  if (!match) throw new Error(`missing ${symbol}`)
  return match
}

function settings(overrides: Partial<Settings> = {}): Settings {
  const next = { ...DEFAULT_SETTINGS, ...overrides }
  if (overrides.defaultDestination && overrides.defaultDestination !== 'dexscreener' && overrides.useUsualVenue === undefined) {
    next.useUsualVenue = false
  }
  return next
}

describe('destination routing', () => {
  it('opens a chosen platform, and the usual trading venue until one is chosen', () => {
    const chosen = routeToken(token('PEPE'), settings({ useUsualVenue: false }))
    expect(chosen).toMatchObject({ mode: 'exact', destinationId: 'dexscreener' })
    expect(chosen.url).toBe('https://dexscreener.com/ethereum/0x6982508145454ce325ddbe47a25d4ec3d2311933')

    const btc = routeToken(token('BTC'), settings())
    expect(btc.url).toContain('tradingview.com/chart/?symbol=BINANCE%3ABTCUSDT')
    expect(btc.mode).toBe('exact')

    const pepe = routeToken(token('PEPE'), settings())
    expect(pepe.destinationId).toBe('dexscreener')
    expect(pepe.url).toBe('https://dexscreener.com/ethereum/0x6982508145454ce325ddbe47a25d4ec3d2311933')

    const wif = routeToken(token('WIF'), settings())
    expect(wif.url).toBe('https://birdeye.so/token/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm?chain=solana')

    const searched = directChart(token('BTC'), settings({ useUsualVenue: false }))
    expect(searched?.mode).toBe('exact')
    expect(searched?.url).toContain('tradingview.com/chart')
    expect(searched?.url).not.toContain('search')
  })

  it('uses a known TradingView pair and does not invent one', () => {
    const btc = routeToken(token('BTC'), settings({ defaultDestination: 'tradingview' }))
    expect(btc.url).toContain('BINANCE%3ABTCUSDT')
    expect(btc.mode).toBe('exact')

    const ondo = routeToken(token('ONDO'), settings({ defaultDestination: 'tradingview' }))
    expect(ondo.mode).toBe('search')
    expect(ondo.url).toContain('symbol=ONDO')
    expect(ondo.url).not.toContain('BINANCE')
  })

  it('respects a per-chain destination', () => {
    const pepe = routeToken(token('PEPE'), settings({ destinationByChain: { ethereum: 'uniswap' } }))
    expect(pepe.destinationId).toBe('uniswap')
    expect(pepe.url).toContain('app.uniswap.org/explore/tokens/ethereum/0x6982508145454ce325ddbe47a25d4ec3d2311933')
  })

  it('builds Birdeye and Jupiter links for Solana and falls back otherwise', () => {
    const wif = routeToken(token('WIF'), settings({ defaultDestination: 'birdeye' }))
    expect(wif.url).toBe('https://birdeye.so/token/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm?chain=solana')

    const jup = routeToken(token('WIF'), settings({ defaultDestination: 'jupiter' }))
    expect(jup.url).toBe('https://jup.ag/swap/SOL-EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')

    const btc = routeToken(token('BTC'), settings({ defaultDestination: 'jupiter' }))
    expect(btc.mode).toBe('fallback')
    expect(btc.url).toContain('dexscreener.com/search?q=BTC')
  })

  it('opens CoinGecko profiles and searches when the id is unknown', () => {
    const sol = routeToken(token('SOL'), settings({ defaultDestination: 'coingecko' }))
    expect(sol.url).toBe('https://www.coingecko.com/en/coins/solana')
    const search = routeSearch('MOON', settings({ defaultDestination: 'coingecko' }))
    expect(search.url).toContain('coingecko.com/en/search?query=MOON')
  })

  it('opens the trade screen on the terminal the trader picked', () => {
    const wif = 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm'
    const pepe = '0x6982508145454ce325ddbe47a25d4ec3d2311933'
    expect(directChart(token('WIF'), settings({ defaultDestination: 'axiom' }))?.url).toBe(`https://axiom.trade/t/${wif}`)
    expect(directChart(token('WIF'), settings({ defaultDestination: 'fomo' }))?.url).toBe(`https://fomo.family/tokens/solana/${wif}`)
    expect(directChart(token('WIF'), settings({ defaultDestination: 'pumpfun' }))?.url).toBe(`https://pump.fun/coin/${wif}`)
    expect(directChart(token('WIF'), settings({ defaultDestination: 'gmgn' }))?.url).toBe(`https://gmgn.ai/sol/token/${wif}`)
    expect(directChart(token('PEPE'), settings({ defaultDestination: 'gmgn' }))?.url).toBe(`https://gmgn.ai/eth/token/${pepe}`)
    expect(directChart(token('WIF'), settings({ defaultDestination: 'padre' }))?.url).toBe(`https://trade.padre.gg/trade/solana/${wif}`)

    const elsewhere = directChart(token('PEPE'), settings({ defaultDestination: 'axiom' }))
    expect(elsewhere).toBeNull()
    expect(directChart(token('WIF'), settings({ defaultDestination: 'fomo' }))?.url).toContain('fomo.family/tokens/solana/')
    const picked = firstOpenable([token('PEPE'), token('WIF')], settings({ defaultDestination: 'fomo' }), null)
    expect(picked?.symbol).toBe('WIF')
  })

  it('opens any stock or perp ticker on the selected terminal by its symbol', () => {
    expect(marketBySymbol('fomo', 'TSLA')?.url).toBe('https://fomo.family/perpetual-futures/tsla')
    expect(marketBySymbol('fomo', 'NVDA')?.url).toBe('https://fomo.family/perpetual-futures/nvda')
    expect(marketBySymbol('fomo', 'RKLB')?.url).toBe('https://fomo.family/perpetual-futures/rklb')
    expect(marketBySymbol('axiom', 'TSLA')).toBeNull()
    expect(directChart(token('WIF'), settings({ defaultDestination: 'fomo' }))?.url).toContain('/tokens/solana/')
    expect(directChart(resolveSymbol('TSLA', null).token!, settings())?.url).toContain('NASDAQ%3ATSLA')
  })

  it('turns a pasted coin link into a reusable terminal template', () => {
    const pasted = templateFromPaste('https://trade.example.com/solana/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm?ref=me')
    expect(pasted).toBe('https://trade.example.com/solana/{address}?ref=me')
    const route = routeToken(token('WIF'), settings({ defaultDestination: 'custom', customDestinationTemplate: pasted }))
    expect(route.url).toBe('https://trade.example.com/solana/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm?ref=me')
    expect(isAllowedDestination(route.url, pasted)).toBe(true)
  })

  it('encodes custom templates and rejects unsafe ones', () => {
    const custom = settings({
      defaultDestination: 'custom',
      customDestinationTemplate: 'https://charts.example.com/{chain}/{symbol}?q={name}',
    })
    const route = routeToken(token('SOL'), custom)
    expect(route.url).toBe('https://charts.example.com/solana/SOL?q=Solana')
    expect(applyTemplate('javascript:alert({symbol})', token('SOL'))).toBeNull()
    expect(applyTemplate('https://evil.example/{address}', token('BTC'))).toBeNull()
    expect(applyTemplate('https://evil.example/<script>', token('SOL'))).toBeNull()
  })
})

describe('destination allowlist', () => {
  it('allows known hosts and the saved custom host only', () => {
    expect(isAllowedDestination('https://axiom.trade/t/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')).toBe(true)
    expect(isAllowedDestination('https://fomo.family/tokens/solana/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')).toBe(true)
    expect(isAllowedDestination('https://pump.fun/coin/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')).toBe(true)
    expect(isAllowedDestination('https://gmgn.ai/sol/token/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')).toBe(true)
    expect(isAllowedDestination('https://trade.padre.gg/trade/solana/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm')).toBe(true)
    expect(isAllowedDestination('https://dexscreener.com/search?q=BTC')).toBe(true)
    expect(isAllowedDestination('http://dexscreener.com/search?q=BTC')).toBe(false)
    expect(isAllowedDestination('javascript:alert(1)')).toBe(false)
    expect(isAllowedDestination('https://evil.example/token')).toBe(false)
    expect(isAllowedDestination('https://user:pass@dexscreener.com/x')).toBe(false)
    expect(
      isAllowedDestination('https://charts.example.com/solana/SOL', 'https://charts.example.com/{chain}/{symbol}'),
    ).toBe(true)
  })
})
