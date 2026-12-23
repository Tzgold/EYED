import { afterEach, describe, expect, it } from 'vitest'
import { brand } from '../src/brand'
import { startPage, type Runtime } from '../src/content/start'
import { DEFAULT_SETTINGS } from '../src/shared/settings'
import type { NormalizedToken, Settings } from '../src/shared/types'

function runtime(overrides: Partial<Settings> = {}, tokens: NormalizedToken[] = []) {
  let settings: Settings = { ...DEFAULT_SETTINGS, ...overrides }
  let listener: ((settings: Settings) => void) | null = null
  const opened: string[] = []
  return {
    opened,
    api: {
      async getSettings() {
        return settings
      },
      subscribe(next: (settings: Settings) => void) {
        listener = next
        return () => {
          listener = null
        }
      },
      openUrl(url: string) {
        opened.push(url)
      },
      async lookup() {
        return { ok: true, tokens }
      },
      recordRecent() {},
    } satisfies Runtime,
    set(next: Settings) {
      settings = next
      listener?.(next)
    },
  }
}

describe('live page behavior', () => {
  let stop: (() => void) | null = null

  afterEach(() => {
    stop?.()
    stop = null
    document.body.innerHTML = ''
    document.querySelector(brand.menuElement)?.remove()
  })

  it('opens real HYPE instead of a same-ticker DexScreener clone', async () => {
    document.body.innerHTML = '<p>$HYPE bounced.</p>'
    const harness = runtime({}, [
      {
        symbol: 'HYPE',
        name: 'Hyperliquid',
        chain: 'solana',
        address: 'D9U424Wi8QQJukgppJqJ8FybbgJnvzaS1GzTH2BHWGLT',
        confidence: 'ambiguous',
        source: 'api',
      },
    ])
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual(['https://www.coingecko.com/en/coins/hyperliquid'])
    expect(harness.opened.join(' ')).not.toContain('D9U424Wi8QQJukgppJqJ8FybbgJnvzaS1GzTH2BHWGLT')
  })

  it('opens listed ZEC on the FOMO perp market instead of a same-ticker clone', async () => {
    document.body.innerHTML = '<p>$ZEC bounced.</p>'
    const harness = runtime(
      { useUsualVenue: false, defaultDestination: 'fomo' },
      [
        {
          symbol: 'ZEC',
          name: 'Zcash',
          chain: 'solana',
          address: 'F6KkTuEQN8XX9ZwdmZBkB96WvDg8YGrNNzLRXqpLJTd6',
          confidence: 'ambiguous',
          source: 'api',
        },
      ],
    )
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual(['https://fomo.family/perps/zec'])
  })

  it('opens PEPE on the FOMO chart when FOMO has no Ethereum token page', async () => {
    document.body.innerHTML = '<p>$PEPE bounced.</p>'
    const harness = runtime({ useUsualVenue: false, defaultDestination: 'fomo' })
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual(['https://fomo.family/perps/kpepe'])
  })

  it('opens the real BTC chart on FOMO', async () => {
    document.body.innerHTML = '<p>$BTC bounced.</p>'
    const harness = runtime({ useUsualVenue: false, defaultDestination: 'fomo' })
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual(['https://fomo.family/perps/btc'])
  })

  it('opens the real ZEC chart when Axiom cannot show that coin', async () => {
    document.body.innerHTML = '<p>$ZEC bounced.</p>'
    const harness = runtime(
      { useUsualVenue: false, defaultDestination: 'axiom' },
      [
        {
          symbol: 'ZEC',
          name: 'Zcash',
          chain: 'solana',
          address: 'F6KkTuEQN8XX9ZwdmZBkB96WvDg8YGrNNzLRXqpLJTd6',
          confidence: 'ambiguous',
          source: 'api',
        },
      ],
    )
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual([])
    expect(harness.opened.join(' ')).not.toContain('F6KkTuEQN8XX9ZwdmZBkB96WvDg8YGrNNzLRXqpLJTd6')
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('Axiom')
  })

  it('opens the real PEPE contract when Axiom cannot show that coin', async () => {
    document.body.innerHTML = '<p>$PEPE bounced.</p>'
    const harness = runtime(
      { useUsualVenue: false, defaultDestination: 'axiom' },
      [
        {
          symbol: 'PEPE',
          name: 'Pepe',
          chain: 'solana',
          address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
          confidence: 'ambiguous',
          source: 'api',
        },
      ],
    )
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual([])
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('Axiom')
  })

  it('asks before leaving FOMO when the chosen chain is not listed there', async () => {
    document.body.innerHTML = '<p>Which $USDC?</p>'
    const harness = runtime({ useUsualVenue: false, defaultDestination: 'fomo' })
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    const menu = document.querySelector(brand.menuElement)?.shadowRoot
    const ethereum = [...(menu?.querySelectorAll('button') ?? [])].find((button) => button.textContent?.includes('Ethereum'))
    ethereum?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened.join(' ')).not.toContain('dexscreener.com')
    expect(harness.opened.join(' ')).not.toContain('birdeye.so')
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('FOMO')
  })

  it('asks which chart to open when lookup finds several tokens for one ticker', async () => {
    document.body.innerHTML = '<p>$MOON just listed.</p>'
    const harness = runtime({}, [
      {
        symbol: 'MOON',
        name: 'Moon Clone',
        chain: 'solana',
        address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
        confidence: 'ambiguous',
        source: 'api',
      },
      {
        symbol: 'MOON',
        name: 'Real Moon',
        chain: 'solana',
        address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
        confidence: 'ambiguous',
        source: 'api',
      },
    ])
    const page = await startPage(harness.api)
    stop = () => page.stop()
    document.querySelector(brand.element)?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(harness.opened).toEqual([])
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('Moon Clone')
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('Real Moon')
  })

  it('opens a confident token from the eye and asks when the ticker is shared', async () => {
    document.body.innerHTML = '<article><h1>$BTC</h1><p>Which $USDC?</p><a href="/keep">$SOL</a></article>'
    const harness = runtime()
    const page = await startPage(harness.api)
    stop = () => page.stop()

    const marks = [...document.querySelectorAll(brand.element)]
    expect(marks).toHaveLength(3)
    marks[2]?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(harness.opened.at(-1)).toContain('tradingview.com/chart/?symbol=BINANCE%3ASOLUSDT')
    expect(document.querySelector('a')?.getAttribute('href')).toBe('/keep')

    marks[1]?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    const menu = document.querySelector(brand.menuElement)?.shadowRoot
    expect(harness.opened).toHaveLength(1)
    expect(menu?.textContent).toContain('USD Coin')
    expect(menu?.textContent).toContain('Solana')
  })

  it('uses the chain named beside that ticker, not an earlier one in the paragraph', async () => {
    document.body.innerHTML =
      '<p>Shared ticker, no chain: $USDC. Same ticker with a chain: Solana $USDC.</p>'
    const harness = runtime()
    const page = await startPage(harness.api)
    stop = () => page.stop()

    const marks = [...document.querySelectorAll(brand.element)]
    expect(marks.map((element) => element.getAttribute('data-label'))).toEqual([
      'Choose USDC',
      'Open Solana on TradingView',
      'Open USD Coin on Birdeye',
    ])

    marks[0]?.shadowRoot?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(harness.opened).toHaveLength(0)
    expect(document.querySelector(brand.menuElement)?.shadowRoot?.textContent).toContain('Ethereum')

    marks[2]?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(harness.opened.at(-1)).toContain('birdeye.so/token/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v?chain=solana')
  })

  it('still opens a ticker when custom elements are unavailable', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'customElements')
    Object.defineProperty(globalThis, 'customElements', { configurable: true, value: null })
    try {
      document.body.innerHTML = '<a id="sol" href="https://example.com/keep">$SOL</a>'
      const harness = runtime()
      const page = await startPage(harness.api)
      stop = () => page.stop()
      const event = new MouseEvent('click', { bubbles: true, cancelable: true })
      document.querySelector('#sol')?.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(harness.opened.at(-1)).toContain('tradingview.com/chart/?symbol=BINANCE%3ASOLUSDT')
      expect(document.querySelector('#sol')?.getAttribute('href')).toBe('https://example.com/keep')
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'customElements', descriptor)
    }
  })

  it('opens an X cashtag instead of the site search link', async () => {
    document.body.innerHTML =
      '<p>How i made $27k in 1 minute on <a id="tag" href="/search?q=%24ANSEM&src=cashtag_click">$ANSEM</a>!</p>'
    const harness = runtime({}, [
      {
        symbol: 'ANSEM',
        name: 'Ansem',
        chain: 'solana',
        address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
        dexscreenerUrl: 'https://dexscreener.com/solana/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
        confidence: 'high',
        source: 'api',
      },
    ])
    const page = await startPage(harness.api)
    stop = () => page.stop()

    const link = document.querySelector('#tag')
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    link?.dispatchEvent(event)
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(event.defaultPrevented).toBe(true)
    expect(harness.opened.at(-1)).toContain('birdeye.so/token/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263?chain=solana')
    expect(harness.opened.at(-1)).not.toContain('/search')
    expect(link?.getAttribute('href')).toContain('%24ANSEM')
  })

  it('picks up text inserted after the first scan and removes icons when disabled', async () => {
    document.body.innerHTML = '<div id="feed"><p>Quiet page.</p></div>'
    const harness = runtime()
    const page = await startPage(harness.api)
    stop = () => page.stop()
    expect(document.querySelector(brand.element)).toBeNull()

    const post = document.createElement('p')
    post.textContent = 'New listing $WIF'
    document.querySelector('#feed')?.append(post)
    await new Promise((resolve) => setTimeout(resolve, 250))
    expect(post.querySelector(brand.element)).not.toBeNull()

    harness.set({ ...DEFAULT_SETTINGS, enabled: false })
    expect(document.querySelector(brand.element)).toBeNull()
  })
})
