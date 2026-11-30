import { describe, expect, it } from 'vitest'
import { brand } from '../src/brand'
import { createSession, scanRoot } from '../src/content/scanner'
import { shouldSkipElement } from '../src/content/skip'
import { DEFAULT_SETTINGS } from '../src/shared/settings'

function session(overrides: Partial<typeof DEFAULT_SETTINGS> = {}) {
  return createSession({ ...DEFAULT_SETTINGS, ...overrides })
}

describe('page scanning', () => {
  it('wraps tickers once and leaves the original words intact', () => {
    document.body.innerHTML = '<p id="copy">Hello $SOL, and $SOL again.</p><p id="plain">No token here.</p>'
    const state = session()
    expect(scanRoot(document.body, state)).toBe(2)
    expect(scanRoot(document.body, state)).toBe(0)
    expect(document.querySelectorAll(brand.element)).toHaveLength(2)
    expect(document.querySelector('#copy')?.textContent).toBe('Hello $SOL, and $SOL again.')
    expect(document.querySelector('#plain')?.childNodes).toHaveLength(1)
  })

  it('skips code, inputs, editable regions, and hidden text', () => {
    document.body.innerHTML = `
      <p>$ETH</p>
      <code>$ETH</code>
      <pre><span>$ETH</span></pre>
      <textarea>$ETH</textarea>
      <div contenteditable="true">$ETH</div>
      <div aria-hidden="true">$ETH</div>
    `
    scanRoot(document.body, session())
    expect(document.querySelectorAll(brand.element)).toHaveLength(1)
    expect(shouldSkipElement(document.querySelector('code'))).toBe(true)
  })

  it('joins a cashtag that was split across inline nodes and ignores invisible breaks', () => {
    document.body.innerHTML = '<p id="split"><span>$</span><span>SOL</span> today</p><p id="zw">Buy $S\u200bOL now</p>'
    expect(scanRoot(document.body, session())).toBe(2)
    expect(document.querySelector('#split')?.textContent).toBe('$SOL today')
    expect(document.querySelector('#split')?.querySelector(brand.element)?.textContent).toBe('$SOL')
    const hidden = document.querySelector('#zw')?.querySelector(brand.element)?.textContent ?? ''
    expect(hidden.replace(/\u200b/g, '')).toBe('$SOL')
    document.body.innerHTML = '<p><span>costs $</span><span>Send help</span></p>'
    expect(scanRoot(document.body, session())).toBe(0)
  })

  it('marks a ticker inside a link without replacing the link', () => {
    document.body.innerHTML = '<a id="sol" href="https://example.com/sol">$SOL</a>'
    scanRoot(document.body, session())
    const link = document.querySelector('#sol')
    expect(link?.getAttribute('href')).toBe('https://example.com/sol')
    expect(link?.querySelector(brand.element)?.textContent).toBe('$SOL')
  })

  it('scans only the nodes that were added later', () => {
    document.body.innerHTML = '<div id="feed"></div>'
    const state = session()
    scanRoot(document.body, state)
    const post = document.createElement('p')
    post.textContent = 'Just listed $BONK'
    document.querySelector('#feed')?.append(post)
    expect(scanRoot(post, state)).toBe(1)
    expect(post.querySelector(brand.element)?.getAttribute('data-label')).toContain('Bonk')
  })

  it('stops at the icon cap and does nothing while disabled', () => {
    document.body.innerHTML = '<p>$BTC $ETH $SOL</p>'
    const capped = session()
    capped.cap = 1
    expect(scanRoot(document.body, capped)).toBe(1)
    document.body.innerHTML = '<p>$BTC</p>'
    expect(scanRoot(document.body, session({ enabled: false }))).toBe(0)
    expect(document.querySelector(brand.element)).toBeNull()
  })

  it('stays quiet when the page has no custom element registry', () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'customElements')
    Object.defineProperty(globalThis, 'customElements', { configurable: true, value: null })
    try {
      document.body.innerHTML = '<p>$BTC</p>'
      expect(() => scanRoot(document.body, session())).not.toThrow()
      expect(document.querySelector(brand.element)).toBeNull()
      expect(document.body.textContent).toContain('$BTC')
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'customElements', descriptor)
    }
  })
})
