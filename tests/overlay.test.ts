import { afterEach, describe, expect, it } from 'vitest'
import { createOverlay } from '../src/content/overlay'
import { eyeCorner } from '../src/content/reading'
import { createSession } from '../src/content/scanner'
import { DEFAULT_SETTINGS } from '../src/shared/settings'

describe('overlay pins', () => {
  let stop: (() => void) | null = null

  afterEach(() => {
    stop?.()
    stop = null
    document.body.innerHTML = ''
    document.querySelector('[data-eyed-layer]')?.remove()
  })

  it('puts the eye on the top-right corner of the ticker', () => {
    expect(eyeCorner({ top: 40, right: 120 }, 18)).toEqual({ left: 115, top: 28 })
  })

  it('pins a split cashtag, a zero-width cashtag, and a cashtag link once', () => {
    document.body.innerHTML = `
      <article>
        <div data-testid="tweetText">
          <span>$</span><span>SOL</span>
          <span>then $S\u200bON</span>
          <a href="/search?q=%24PEPE&src=cashtag_click"><span>$</span><span>PEPE</span></a>
        </div>
      </article>`
    const overlay = createOverlay(document, () => {})
    stop = () => overlay.stop()
    overlay.scan(document.body, createSession(DEFAULT_SETTINGS))
    expect(document.querySelectorAll('[data-eyed-pin]')).toHaveLength(3)
  })

  it('does not pin a profile name in the post header', () => {
    document.body.innerHTML = `
      <header><a href="/rasmr_eth">rasmr</a></header>
      <div data-testid="tweetText">hello $BTC</div>`
    const overlay = createOverlay(document, () => {})
    stop = () => overlay.stop()
    overlay.scan(document.body, createSession(DEFAULT_SETTINGS))
    expect(document.querySelectorAll('[data-eyed-pin]')).toHaveLength(1)
  })
})
