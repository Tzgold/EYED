import { describe, expect, it } from 'vitest'
import { isTradingTerminal } from '../src/content/sites'

describe('trading terminals', () => {
  it('recognizes the terminals a row already opens', () => {
    expect(isTradingTerminal('fomo.family')).toBe(true)
    expect(isTradingTerminal('www.fomo.family')).toBe(true)
    expect(isTradingTerminal('axiom.trade')).toBe(true)
    expect(isTradingTerminal('gmgn.ai')).toBe(true)
    expect(isTradingTerminal('pump.fun')).toBe(true)
    expect(isTradingTerminal('terminal.pump.fun')).toBe(true)
    expect(isTradingTerminal('trade.padre.gg')).toBe(true)
    expect(isTradingTerminal('photon-sol.tinyastro.io')).toBe(true)
    expect(isTradingTerminal('neo.bullx.io')).toBe(true)
    expect(isTradingTerminal('trojan.com')).toBe(true)
    expect(isTradingTerminal('app.hyperliquid.xyz')).toBe(true)
    expect(isTradingTerminal('lighter.xyz')).toBe(true)
    expect(isTradingTerminal('app.drift.trade')).toBe(true)
    expect(isTradingTerminal('ape.pro')).toBe(true)
  })

  it('still scans posts, articles, and charts', () => {
    expect(isTradingTerminal('x.com')).toBe(false)
    expect(isTradingTerminal('dexscreener.com')).toBe(false)
    expect(isTradingTerminal('www.tradingview.com')).toBe(false)
    expect(isTradingTerminal('')).toBe(false)
  })

  it('treats a pasted terminal as one too', () => {
    expect(isTradingTerminal('app.example.com', 'https://app.example.com/trade/{address}')).toBe(true)
    expect(isTradingTerminal('x.com', 'https://app.example.com/trade/{address}')).toBe(false)
  })
})
