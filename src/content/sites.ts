/**
 * Sites whose whole job is a trade screen. A click on the coin already opens
 * the market, so the eye stays off. Posts, articles, and charts are not in
 * this list. A terminal the trader pasted is included from their own link.
 */
export const TERMINAL_HOSTS = [
  'fomo.family',
  'axiom.trade',
  'gmgn.ai',
  'pump.fun',
  'padre.gg',
  'tinyastro.io',
  'bullx.io',
  'trojan.com',
  'hyperliquid.xyz',
  'lighter.xyz',
  'drift.trade',
  'aevo.xyz',
  'dydx.trade',
  'dydx.exchange',
  'gmx.io',
  'ape.pro',
  'bananagun.io',
]

export function terminalExcludeMatches(): string[] {
  return TERMINAL_HOSTS.flatMap((host) => [`*://${host}/*`, `*://*.${host}/*`])
}

/** A trading terminal already opens the market when the row is clicked. */
export function isTradingTerminal(hostname: string, customTemplate = ''): boolean {
  const host = normalize(hostname)
  if (!host) return false
  if (TERMINAL_HOSTS.some((item) => host === item || host.endsWith(`.${item}`))) return true
  const custom = templateHost(customTemplate)
  return custom !== null && (host === custom || host.endsWith(`.${custom}`))
}

function normalize(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, '')
}

function templateHost(template: string): string | null {
  if (!template.trim()) return null
  try {
    const url = new URL(template.trim())
    if (url.protocol !== 'https:') return null
    return normalize(url.hostname)
  } catch {
    return null
  }
}
