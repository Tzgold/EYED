import { describe, expect, it } from 'vitest'
import { isAllowedDestination } from '../src/destinations/allowlist'
import { applyTemplate, templateFromPaste } from '../src/destinations/template'
import { chartOnChosen } from '../src/content/menu-model'
import { directChart, firstOpenable, marketBySymbol, routeSearch, routeToken, usualTradingVenue } from '../src/destinations/router'
import { TOKEN_CATALOG } from '../src/token/catalog'
import { recordToToken, resolveSymbol } from '../src/token/resolve'
import type { DestinationId } from '../src/shared/types'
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
    expect(searched).toBeNull()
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
    const picked = firstOpenable([token('PEPE'), token('WIF')], settings({ defaultDestination: 'fomo' }), 'solana')
    expect(picked?.symbol).toBe('WIF')
  })

  it('opens any stock or perp ticker on the selected terminal by its symbol', () => {
    expect(marketBySymbol('fomo', 'TSLA')?.url).toBe('https://fomo.family/perps/tsla')
    expect(marketBySymbol('fomo', 'NVDA')?.url).toBe('https://fomo.family/perps/nvda')
    expect(marketBySymbol('fomo', 'RKLB')?.url).toBe('https://fomo.family/perps/rklb')
    expect(marketBySymbol('fomo', 'ZEC')?.url).toBe('https://fomo.family/perps/zec')
    expect(marketBySymbol('fomo', 'BTC')?.url).toBe('https://fomo.family/perps/btc')
    expect(marketBySymbol('fomo', 'PEPE')?.url).toBe('https://fomo.family/perps/kpepe')
    expect(marketBySymbol('fomo', 'USDC')).toBeNull()
    expect(marketBySymbol('axiom', 'TSLA')).toBeNull()
    expect(directChart(token('WIF'), settings({ defaultDestination: 'fomo' }))?.url).toContain('/tokens/solana/')
    expect(directChart(resolveSymbol('TSLA', null).token!, settings())?.url).toContain('NASDAQ%3ATSLA')
  })

  it('opens every catalog ticker on a real chart for the default venue and for FOMO', () => {
    const symbols = [...new Set(TOKEN_CATALOG.map((token) => token.symbol))]
    for (const symbol of symbols) {
      const resolved = resolveSymbol(symbol, null)
      if (resolved.status !== 'unique' || !resolved.token) continue
      const usual = usualTradingVenue(resolved.token)
      const usualChart = directChart(resolved.token, settings({ useUsualVenue: true }))
      expect(usualChart, `${symbol} usual venue ${usual}`).not.toBeNull()
      expect(usualChart?.url).not.toContain('search')
      expect(usualChart?.url).not.toContain('perpetual-futures')

      const fomoChart = chartOnChosen(resolved.token, settings({ defaultDestination: 'fomo' }))
      if (!fomoChart) continue
      expect(fomoChart.url.startsWith('https://fomo.family/')).toBe(true)
      expect(fomoChart.url).not.toContain('perpetual-futures')
      expect(fomoChart.url).not.toContain('search')
    }

    expect(chartOnChosen(token('PEPE'), settings({ defaultDestination: 'fomo' }))?.url).toBe('https://fomo.family/perps/kpepe')
    expect(chartOnChosen(token('HYPE'), settings({ useUsualVenue: true }))?.url).toBe('https://www.coingecko.com/en/coins/hyperliquid')
    expect(chartOnChosen(token('WIF'), settings({ defaultDestination: 'fomo' }))?.url).toContain('/tokens/solana/')
    expect(chartOnChosen(token('TON'), settings({ defaultDestination: 'fomo' }))).toBeNull()
  })

  it('keeps every catalog record on the chosen destination or asks', () => {
    const destinations: DestinationId[] = [
      'axiom', 'fomo', 'pumpfun', 'gmgn', 'padre', 'dexscreener', 'geckoterminal',
      'tradingview', 'birdeye', 'coingecko', 'coinmarketcap', 'binance', 'coinbase',
      'jupiter', 'uniswap',
    ]
    const hostOf: Record<string, string> = {
      axiom: 'axiom.trade',
      fomo: 'fomo.family',
      pumpfun: 'pump.fun',
      gmgn: 'gmgn.ai',
      padre: 'trade.padre.gg',
      dexscreener: 'dexscreener.com',
      geckoterminal: 'www.geckoterminal.com',
      tradingview: 'www.tradingview.com',
      birdeye: 'birdeye.so',
      coingecko: 'www.coingecko.com',
      coinmarketcap: 'coinmarketcap.com',
      binance: 'www.binance.com',
      coinbase: 'www.coinbase.com',
      jupiter: 'jup.ag',
      uniswap: 'app.uniswap.org',
    }

    for (const record of TOKEN_CATALOG) {
      const listed = recordToToken(record, 'catalog')
      const usual = chartOnChosen(listed, settings({ useUsualVenue: true }))
      expect(usual, `${record.symbol} ${record.chain} default`).not.toBeNull()
      expect(usual?.url).not.toContain('search')

      const fomo = chartOnChosen(listed, settings({ defaultDestination: 'fomo' }))
      if (record.chain === 'solana' || record.chain === 'bnb') {
        if (record.address) expect(fomo?.url).toContain(`/tokens/${record.chain === 'bnb' ? 'bnb' : 'solana'}/`)
      } else if (['TON', 'WBTC', 'WETH', 'DAI', 'USDC', 'USDT', 'DEGEN'].includes(record.symbol)) {
        expect(fomo, `${record.symbol} ${record.chain} on FOMO`).toBeNull()
      }

      for (const destination of destinations) {
        const chart = chartOnChosen(listed, settings({ useUsualVenue: false, defaultDestination: destination }))
        if (!chart) continue
        expect(chart.destinationId).toBe(destination)
        expect(new URL(chart.url).hostname).toBe(hostOf[destination])
        expect(chart.url).not.toContain('/search')
        expect(chart.url).not.toContain('perpetual-futures')
      }
    }

    expect(chartOnChosen(token('SHIB'), settings({ defaultDestination: 'fomo' }))?.url).toBe('https://fomo.family/perps/kshib')
    expect(chartOnChosen(token('RNDR'), settings({ defaultDestination: 'fomo' }))?.url).toBe('https://fomo.family/perps/render')
    expect(chartOnChosen(token('LINK'), settings({ defaultDestination: 'fomo' }))?.url).toBe('https://fomo.family/perps/link')
    expect(chartOnChosen(token('WBTC'), settings({ defaultDestination: 'fomo' }))).toBeNull()
    expect(chartOnChosen(token('USDC', 'solana'), settings({ defaultDestination: 'fomo' }))?.url).toContain('/tokens/solana/')
    expect(chartOnChosen(token('USDC', 'ethereum'), settings({ defaultDestination: 'fomo' }))).toBeNull()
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
