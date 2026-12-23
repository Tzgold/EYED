import { describe, expect, it } from 'vitest'
import { createDetectIndex, findCandidates } from '../src/detection/ticker'
import { DEFAULT_SETTINGS } from '../src/shared/settings'
import type { Settings } from '../src/shared/types'

function index(overrides: Partial<Settings> = {}) {
  return createDetectIndex({ ...DEFAULT_SETTINGS, ...overrides })
}

function symbols(text: string, overrides: Partial<Settings> = {}, context?: string) {
  return findCandidates(text, index(overrides), context).filter((item) => item.kind === 'ticker').map((item) => item.symbol)
}

describe('ticker detection', () => {
  it('finds dollar tickers in prose, headlines, and links', () => {
    expect(symbols('The headline is $BTC')).toEqual(['BTC'])
    expect(symbols('posted $SOL and then $PEPE')).toEqual(['SOL', 'PEPE'])
    expect(symbols('($eth)')).toEqual(['ETH'])
  })

  it('keeps punctuation outside the match', () => {
    const [match] = findCandidates('$SOL, then more', index())
    expect(match?.text).toBe('$SOL')
    expect(match?.end).toBe(4)
  })

  it('ignores prices, fiat, and ordinary abbreviations, and keeps stock cashtags', () => {
    const text = 'The CEO raised $100 and $USD 5 while $SPY lagged and the API shipped. $BTC rallied.'
    expect(symbols(text)).toEqual(['SPY', 'BTC'])
    expect(symbols('$TSLA')).toEqual(['TSLA'])
    expect(symbols('TSLA', { detectBareTickers: true })).toEqual([])
  })

  it('ignores email addresses and code-like dollar amounts', () => {
    expect(symbols('Write a@b.com about $ETH.')).toEqual(['ETH'])
    expect(symbols('total $1,200.50')).toEqual([])
  })

  it('rejects unknown two-letter symbols and accepts known ones', () => {
    expect(symbols('$AI $GM $OP')).toEqual(['OP'])
  })

  it('normalizes pair suffixes and aliases', () => {
    expect(symbols('$BTCUSDT and $SOLANA')).toEqual(['BTC', 'SOL'])
    expect(symbols('$SPYUSDT')).toEqual([])
    expect(symbols('$USDT')).toEqual(['USDT'])
  })

  it('hides symbols and lets a custom ticker override the blocklist', () => {
    expect(symbols('$BTC $ETH', { hiddenSymbols: ['BTC'] })).toEqual(['ETH'])
    expect(symbols('$AI', { customTickers: [{ symbol: 'AI', name: 'Custom AI' }] })).toEqual(['AI'])
  })

  it('marks a coin name the same way as its ticker', () => {
    expect(symbols('Bitcoin held while Solana ran')).toEqual(['BTC', 'SOL'])
    expect(symbols('Bitcoin held while Solana ran', { detectBareTickers: false })).toEqual([])
    expect(symbols('Bitcoin Cash split from Bitcoin')).toEqual(['BCH', 'BTC'])
  })

  it('marks a known ticker written in lowercase', () => {
    expect(symbols('zec bounced after btc', { detectBareTickers: true })).toEqual(['ZEC', 'BTC'])
    expect(symbols('the link is fine', { detectBareTickers: true })).toEqual([])
    expect(symbols('zcash held while hyperliquid ran')).toEqual(['ZEC', 'HYPE'])
  })

  it('marks bare tickers only with enough confidence', () => {
    expect(symbols('BTC rallied', { detectBareTickers: true })).toEqual(['BTC'])
    expect(symbols('HYPE held and ZEC bounced', { detectBareTickers: true })).toEqual(['HYPE', 'ZEC'])
    expect(symbols('$NVDA and $HYPE')).toEqual(['NVDA', 'HYPE'])
    expect(symbols('NVDA and ANT', { detectBareTickers: true })).toEqual([])
    expect(symbols('LINK', { detectBareTickers: true })).toEqual([])
    expect(symbols('The LINK token is listed on a crypto exchange', { detectBareTickers: true })).toEqual(['LINK'])
    expect(symbols('BTC rallied', { detectBareTickers: false })).toEqual([])
    expect(symbols('THE CEO AND THE SEC MET ABOUT AN ETF')).toEqual([])
  })

  it('does not treat substrings as tickers', () => {
    expect(symbols('ABSOLUTE SOLAR SOLUTION', { detectBareTickers: true })).toEqual([])
  })

  it('marks coin hashtags, including a name that could be a memecoin', () => {
    const coins = 'why is in GTA6 people only talks about the coins weather it is #DCI or #DacityCoin.'
    expect(symbols(coins)).toEqual(['DCI', 'DACITYCOIN'])
    expect(symbols('what about #JASON and #Lucia ???')).toEqual(['JASON', 'LUCIA'])
    expect(symbols('rasmr @rasmr_eth')).toEqual([])
    expect(symbols('follow rasmr_zec and ping @desk_btc', { detectBareTickers: true })).toEqual([])
    expect(symbols('#SOL')).toEqual(['SOL'])
  })
})

describe('address detection', () => {
  it('finds EVM and Solana addresses and ignores short strings', () => {
    const text = 'ca 0x6982508145454ce325ddbe47a25d4ec3d2311933 and DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 plus notanaddress'
    const found = findCandidates(text, index())
    expect(found.map((item) => item.kind)).toEqual(['address', 'address'])
    expect(found[0]?.addressStyle).toBe('evm')
    expect(found[1]?.chainHint).toBe('solana')
  })

  it('keeps a chain mention next to the ticker it describes', () => {
    const text = 'Shared ticker, no chain: $USDC. Same ticker with a chain: Solana $USDC.'
    const found = findCandidates(text, index()).filter((item) => item.symbol === 'USDC')
    expect(found.map((item) => item.chainHint)).toEqual([null, 'solana'])
  })

  it('uses a single chain mention as a hint', () => {
    const [match] = findCandidates('0x6982508145454ce325ddbe47a25d4ec3d2311933', index(), 'deployed on Base chain')
    expect(match?.chainHint).toBe('base')
  })

  it('can be disabled', () => {
    const text = '0x6982508145454ce325ddbe47a25d4ec3d2311933'
    expect(findCandidates(text, index({ detectAddresses: false }))).toEqual([])
  })
})
