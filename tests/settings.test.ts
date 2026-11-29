import { describe, expect, it } from 'vitest'
import { pushRecent, sanitizeRecent, sanitizeSettings, DEFAULT_SETTINGS } from '../src/shared/settings'
import { decideClick } from '../src/content/decide'
import { buildMenuModel } from '../src/content/menu-model'
import { resolveSymbol } from '../src/token/resolve'
import type { RecentToken } from '../src/shared/types'

describe('settings', () => {
  it('falls back when stored values are unusable', () => {
    const settings = sanitizeSettings({
      enabled: 'yes',
      defaultDestination: 'not-a-destination',
      iconVisibility: 'huge',
      hiddenSymbols: ['btc', 'nope$', 'ETH', 'ETH'],
      customTickers: [{ symbol: 'zz', name: 'Zed' }, { symbol: '1' }],
      customDestinationTemplate: 'javascript:alert(1)',
      destinationByChain: { ethereum: 'birdeye', mars: 'dexscreener' },
    })
    expect(settings.enabled).toBe(DEFAULT_SETTINGS.enabled)
    expect(settings.defaultDestination).toBe('dexscreener')
    expect(settings.useUsualVenue).toBe(true)
    expect(sanitizeSettings({ useUsualVenue: false }).useUsualVenue).toBe(false)
    expect(settings.iconVisibility).toBe('always')
    expect(settings.hiddenSymbols).toEqual(['BTC', 'ETH'])
    expect(settings.customTickers).toEqual([{ symbol: 'ZZ', name: 'Zed' }])
    expect(settings.customDestinationTemplate).toBe('')
    expect(settings.destinationByChain).toEqual({ ethereum: 'birdeye' })
  })

  it('keeps a half-typed https template', () => {
    expect(sanitizeSettings({ customDestinationTemplate: 'https://' }).customDestinationTemplate).toBe('https://')
  })
})

describe('recent tokens', () => {
  it('dedupes, orders newest first, and stores no page address', () => {
    const first: RecentToken = { symbol: 'SOL', name: 'Solana', chain: 'solana', seenAt: 1 }
    const again: RecentToken = { ...first, seenAt: 2 }
    const other: RecentToken = { symbol: 'PEPE', name: 'Pepe', chain: 'ethereum', seenAt: 3 }
    const list = Array.from({ length: 10 }, (_, index) => ({
      symbol: `T${index}`,
      name: `T${index}`,
      chain: 'generic' as const,
      seenAt: index,
    }))
    expect(pushRecent([first], again)[0]?.seenAt).toBe(2)
    expect(pushRecent([first], again)).toHaveLength(1)
    expect(pushRecent(pushRecent([first], other), again).map((item) => item.symbol)).toEqual(['SOL', 'PEPE'])
    expect(pushRecent(list, other)).toHaveLength(8)
    expect(sanitizeRecent([{ ...first, url: 'https://secret.example' }])[0]).not.toHaveProperty('url')
  })
})

describe('click decisions and menus', () => {
  it('opens a confident token immediately and asks when the ticker is shared', () => {
    const pepe = resolveSymbol('PEPE', null)
    const usdc = resolveSymbol('USDC', null)
    expect(decideClick(pepe, false)).toBe('open')
    expect(decideClick(pepe, true)).toBe('menu')
    expect(decideClick(usdc, false)).toBe('menu')
  })

  it('lists each USDC chain without a search page', () => {
    const model = buildMenuModel({
      resolution: resolveSymbol('USDC', null),
      settings: DEFAULT_SETTINGS,
      lookup: 'idle',
    })
    expect(model.rows.filter((row) => row.token).length).toBeGreaterThan(1)
    expect(model.rows.some((row) => row.id === 'search' || row.url?.includes('/search'))).toBe(false)
    expect(model.subtitle).toContain('Pick')
  })
})
