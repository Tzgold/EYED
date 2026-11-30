import { describe, expect, it } from 'vitest'
import { cashtagFromHref, hashtagFromHref, hitFromClick, tickerAround } from '../src/content/hit'

describe('cashtag clicks', () => {
  it('reads an X search link as the ticker', () => {
    expect(cashtagFromHref('/search?q=%24ANSEM&src=cashtag_click')).toBe('$ANSEM')
    expect(cashtagFromHref('https://x.com/search?q=$BTC')).toBe('$BTC')
    expect(cashtagFromHref('/search?q=hello')).toBeNull()
  })

  it('keeps the dollar sign when it sits just before the word', () => {
    expect(tickerAround('ANSEM', 2, '$')).toBe('$ANSEM')
    expect(tickerAround('on $ANSEM today', 6)).toBe('$ANSEM')
    expect(tickerAround('$27k', 2)).toBeNull()
  })

  it('treats the cashtag link itself as the click target', () => {
    document.body.innerHTML = '<p>How i made $27k on <a href="/search?q=%24ANSEM&src=cashtag_click">$ANSEM</a>!</p>'
    const link = document.querySelector('a')
    const hit = hitFromClick(link)
    expect(hit?.text).toBe('$ANSEM')
    expect(hit?.anchor).toBe(link)
    expect(hitFromClick(document.querySelector('p'))).toBeNull()
  })

  it('does not treat a profile name as a ticker', () => {
    document.body.innerHTML = '<a href="/rasmr_eth">rasmr</a>'
    expect(hitFromClick(document.querySelector('a'))).toBeNull()
    document.body.innerHTML = '<a href="/hashtag/DCI">#DCI</a>'
    expect(hashtagFromHref('/hashtag/DCI?src=hashtag_click')).toBe('DCI')
    expect(hitFromClick(document.querySelector('a'))?.text).toBe('#DCI')
  })
})
