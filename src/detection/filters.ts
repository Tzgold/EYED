/**
 * Symbols that should not become tickers. Dollar intent is strong, but fiat,
 * macro abbreviations, and heavily cashtagged equities still are not tokens.
 * A custom ticker can override this list.
 */
export const BLOCKED_SYMBOLS = new Set([
  'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD', 'CNY', 'CNH', 'HKD', 'SGD',
  'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'TRY', 'RUB', 'INR', 'IDR', 'MYR',
  'THB', 'PHP', 'VND', 'KRW', 'TWD', 'MXN', 'BRL', 'ZAR', 'AED', 'SAR', 'QAR', 'KWD',
  'ILS', 'NGN', 'PKR', 'BDT', 'UAH', 'CLP', 'COP', 'PEN', 'ARS',
  'GDP', 'CPI', 'ETF', 'IPO', 'SEC', 'FED', 'CEO', 'CTO', 'CFO', 'COO', 'NFT', 'API',
  'SDK', 'URL', 'PDF', 'CSS', 'HTML', 'JSON', 'SQL', 'AWS', 'GCP', 'CPU', 'GPU', 'RAM',
  'SSD', 'USB', 'PIN', 'ATM', 'IRA', 'ROI', 'YOY', 'QOQ', 'EPS', 'FAQ', 'TBD', 'TBA',
  'ASAP', 'DIY', 'RSVP', 'ETA', 'EST', 'PST', 'GMT', 'UTC', 'OK', 'TV', 'PC', 'AI',
  'ML', 'UX', 'UI', 'PR', 'HR', 'OS', 'DB', 'QA', 'AM', 'PM', 'ID', 'IMO', 'FYI',
  'TLDR', 'DM', 'OG', 'IRL', 'BTW', 'TBH', 'NGL', 'IDC', 'IDK', 'IIRC', 'BRB', 'GTG',
  'GG', 'EZ', 'WP', 'GL', 'HF', 'LOL', 'LMAO', 'WTF', 'ATH', 'ATL', 'FDV', 'TVL',
  'APY', 'APR', 'KYC', 'AML', 'DAO', 'DEX', 'CEX', 'PFP', 'ICO', 'IDO', 'IEO', 'TGE',
  'OTC', 'PNL', 'YTD', 'FOMC', 'DJI', 'SPX', 'VIX', 'NYSE', 'NASDAQ', 'LLC', 'INC',
  'AAPL', 'MSFT', 'GOOG', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA', 'AMD', 'INTC',
  'NFLX', 'DIS', 'PYPL', 'SHOP', 'CRM', 'UBER', 'ABNB', 'COIN', 'HOOD', 'PLTR',
  'SMCI', 'AVGO', 'COST', 'WMT', 'JPM', 'BAC', 'GS', 'UNH', 'JNJ', 'XOM', 'CVX',
  'PFE', 'KO', 'PEP', 'NKE', 'BA', 'CAT', 'SPY', 'QQQ', 'IWM', 'DIA', 'VTI', 'VOO',
  'ARKK', 'TQQQ', 'SOXL', 'GME', 'AMC', 'NIO', 'RIVN', 'LCID', 'BABA', 'TSM', 'ASML',
  'ORCL', 'ADBE', 'CSCO', 'QCOM', 'MU', 'NOW', 'SNOW', 'PANW', 'CRWD', 'NET', 'DDOG',
  'ROKU', 'SNAP', 'PINS', 'RBLX', 'DASH', 'LYFT',
])

const QUOTE_SUFFIXES = ['USDT', 'USDC', 'BUSD', 'USD', 'PERP']

export function isBlockedSymbol(symbol: string): boolean {
  return BLOCKED_SYMBOLS.has(symbol)
}

export function stripTradingPair(symbol: string, isKnown: (base: string) => boolean): string | null {
  const upper = symbol.toUpperCase()
  if (isKnown(upper)) return upper
  for (const quote of QUOTE_SUFFIXES) {
    if (!upper.endsWith(quote)) continue
    const base = upper.slice(0, -quote.length)
    if (base.length < 2) continue
    if (isBlockedSymbol(base)) return null
    if (isKnown(base)) return base
  }
  if (isBlockedSymbol(upper)) return null
  return upper
}
