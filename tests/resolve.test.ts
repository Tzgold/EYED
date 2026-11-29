import { describe, expect, it } from 'vitest'
import { parseDexScreenerSearch } from '../src/token/dexscreener'
import { resolveSymbol } from '../src/token/resolve'
import type { Candidate } from '../src/shared/types'
import { resolveCandidate } from '../src/token/resolve'

describe('token resolution', () => {
  it('opens a unique catalog token and keeps the verified contract', () => {
    const result = resolveSymbol('PEPE', null)
    expect(result.status).toBe('unique')
    expect(result.needsLookup).toBe(false)
    expect(result.token).toMatchObject({
      name: 'Pepe',
      chain: 'ethereum',
      address: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
    })
  })

  it('does not treat WETH as ETH', () => {
    expect(resolveSymbol('ETH', null).token?.address).toBeUndefined()
    expect(resolveSymbol('WETH', null).token?.address).toBe('0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2')
  })

  it('keeps shared tickers ambiguous until a chain is clear', () => {
    const ambiguous = resolveSymbol('USDC', null)
    expect(ambiguous.status).toBe('ambiguous')
    expect(ambiguous.token).toBeUndefined()
    expect(ambiguous.matches.length).toBeGreaterThan(1)
    expect(ambiguous.needsLookup).toBe(false)

    const solana = resolveSymbol('USDC', 'solana')
    expect(solana.status).toBe('unique')
    expect(solana.token).toMatchObject({
      chain: 'solana',
      address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    })
  })

  it('does not silently follow a conflicting chain hint', () => {
    const result = resolveSymbol('PEPE', 'solana')
    expect(result.status).toBe('ambiguous')
    expect(result.needsLookup).toBe(true)
    expect(result.matches[0]?.chain).toBe('ethereum')
  })

  it('leaves unknown tickers unresolved', () => {
    const result = resolveSymbol('MOON', null)
    expect(result.status).toBe('unresolved')
    expect(result.needsLookup).toBe(true)
    expect(result.matches).toEqual([])
  })

  it('prefers an exact contract when the chain is labeled', () => {
    const candidate: Candidate = {
      kind: 'address',
      start: 0,
      end: 42,
      text: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      symbol: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      address: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      addressStyle: 'evm',
      chainHint: 'ethereum',
    }
    const result = resolveCandidate(candidate, [])
    expect(result.status).toBe('unique')
    expect(result.token?.confidence).toBe('exact')
  })

  it('asks which EVM chain an unlabeled contract is on', () => {
    const candidate: Candidate = {
      kind: 'address',
      start: 0,
      end: 42,
      text: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      symbol: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      address: '0x6982508145454ce325ddbe47a25d4ec3d2311933',
      addressStyle: 'evm',
      chainHint: null,
    }
    const result = resolveCandidate(candidate, [])
    expect(result.status).toBe('ambiguous')
    expect(result.needsLookup).toBe(true)
    expect(result.matches.map((token) => token.chain)).toContain('base')
  })
})

describe('DexScreener lookup parsing', () => {
  it('dedupes by chain and address, drops other symbols, and keeps safe logos', () => {
    const tokens = parseDexScreenerSearch(
      {
        pairs: [
          {
            chainId: 'solana',
            url: 'https://dexscreener.com/solana/pair',
            pairAddress: 'pair',
            baseToken: { address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', name: 'dogwifhat', symbol: '$WIF' },
            liquidity: { usd: 100 },
            info: { imageUrl: 'https://cdn.dexscreener.com/cms/images/wif.png' },
          },
          {
            chainId: 'solana',
            url: 'https://dexscreener.com/solana/other',
            baseToken: { address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', name: 'dup', symbol: 'WIF' },
            liquidity: { usd: 10 },
          },
          {
            chainId: 'ethereum',
            url: 'javascript:alert(1)',
            baseToken: {
              address: '0x1111111111111111111111111111111111111111',
              name: 'Other',
              symbol: 'WIF',
            },
            liquidity: { usd: 50 },
          },
          {
            chainId: 'solana',
            baseToken: { address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', name: 'USD Coin', symbol: 'USDC' },
            liquidity: { usd: 999999 },
          },
        ],
      },
      'WIF',
    )
    expect(tokens.map((token) => token.chain)).toEqual(['solana', 'ethereum'])
    expect(tokens[0]?.logoUrl).toContain('cdn.dexscreener.com')
    expect(tokens[1]?.dexscreenerUrl).toBeUndefined()
  })

  it('returns nothing for an empty payload', () => {
    expect(parseDexScreenerSearch({ pairs: null }, 'PEPE')).toEqual([])
    expect(parseDexScreenerSearch(null, 'PEPE')).toEqual([])
  })
})
