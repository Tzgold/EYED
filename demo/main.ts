import { parseDexScreenerSearch } from '../src/token/dexscreener'
import { startPage, type Runtime } from '../src/content/start'
import { DEFAULT_SETTINGS } from '../src/shared/settings'

const runtime: Runtime = {
  async getSettings() {
    return { ...DEFAULT_SETTINGS }
  },
  subscribe() {
    return () => undefined
  },
  openUrl(url, newTab) {
    const record = window as Window & { __eyedLastUrl?: string }
    record.__eyedLastUrl = url
    window.open(url, newTab ? '_blank' : '_self', 'noopener,noreferrer')
  },
  async lookup(query) {
    try {
      const response = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`)
      if (!response.ok) return { ok: false, tokens: [] }
      return { ok: true, tokens: parseDexScreenerSearch(await response.json(), query) }
    } catch {
      return { ok: false, tokens: [] }
    }
  },
  recordRecent() {},
}

void startPage(runtime)

document.querySelector('#insert')?.addEventListener('click', () => {
  const post = document.createElement('p')
  post.textContent = 'Fresh post: $BONK just printed.'
  document.querySelector('#feed')?.prepend(post)
})
