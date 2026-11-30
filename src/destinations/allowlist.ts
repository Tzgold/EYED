export const ALLOWED_HOSTS = new Set([
  'dexscreener.com',
  'www.geckoterminal.com',
  'www.tradingview.com',
  'birdeye.so',
  'www.birdeye.so',
  'www.coingecko.com',
  'coingecko.com',
  'coinmarketcap.com',
  'www.coinmarketcap.com',
  'www.binance.com',
  'www.coinbase.com',
  'jup.ag',
  'app.uniswap.org',
  'axiom.trade',
  'fomo.family',
  'pump.fun',
  'gmgn.ai',
  'trade.padre.gg',
  'etherscan.io',
  'basescan.org',
  'arbiscan.io',
  'optimistic.etherscan.io',
  'polygonscan.com',
  'bscscan.com',
  'snowtrace.io',
  'solscan.io',
])

export function isAllowedDestination(value: string, customTemplate = ''): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:') return false
  if (url.username || url.password) return false
  const host = url.hostname.toLowerCase()
  if (ALLOWED_HOSTS.has(host)) return true
  const templateHost = templateHostOf(customTemplate)
  return templateHost !== null && templateHost === host
}

function templateHostOf(template: string): string | null {
  if (!template.trim()) return null
  try {
    const url = new URL(template.trim())
    if (url.protocol !== 'https:' || url.username || url.password) return null
    return url.hostname.toLowerCase()
  } catch {
    return null
  }
}
