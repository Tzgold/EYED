/**
 * FOMO perp markets listed on 22 Dec 2026. A slug that is not on this list
 * is not opened, even if the FOMO site returns a page for it.
 */
const FOMO_PERPS = new Set([
  '0G', '2Z',
  'AAVE', 'ACE', 'ADA', 'AERO', 'AIXBT', 'ALGO', 'ALT', 'ANIME', 'APE', 'APT', 'AR', 'ARB', 'ASTER', 'ATOM', 'AVAX', 'AVNT', 'AXS', 'AZTEC',
  'BABY', 'BANANA', 'BCH', 'BERA', 'BIGTIME', 'BIO', 'BLUR', 'BNB', 'BOME', 'BRETT', 'BSV', 'BTC',
  'CAKE', 'CASHCAT', 'CC', 'CELO', 'CFX', 'CHIP', 'COMP', 'CRV',
  'DASH', 'DOGE', 'DOT', 'DYDX', 'DYM',
  'EIGEN', 'ENA', 'ENS', 'ETC', 'ETH', 'ETHFI',
  'FARTCOIN', 'FET', 'FIL', 'FOGO',
  'GALA', 'GAS', 'GMT', 'GMX', 'GOAT', 'GRAM', 'GRASS', 'GRIFFAIN',
  'HBAR', 'HEMI', 'HMSTR', 'HYPE', 'HYPER',
  'ICP', 'IMX', 'INIT', 'INJ', 'IO', 'IOTA',
  'JTO', 'JUP',
  'KAITO', 'KAS', 'KBONK', 'KFLOKI', 'KLUNC', 'KNEIRO', 'KPEPE', 'KSHIB',
  'LAYER', 'LDO', 'LINEA', 'LINK', 'LIT', 'LTC',
  'MANTA', 'ME', 'MEGA', 'MELANIA', 'MEME', 'MERL', 'MET', 'MINA', 'MNT', 'MON', 'MOODENG', 'MORPHO', 'MOVE',
  'NEAR', 'NEO', 'NIL', 'NOT', 'NXPC',
  'ONDO', 'OP', 'ORDI',
  'PAXG', 'PENDLE', 'PENGU', 'PEOPLE', 'POL', 'POLYX', 'PONS', 'POPCAT', 'PROVE', 'PUMP', 'PURR', 'PYTH',
  'RENDER', 'RESOLV', 'REZ', 'RSR', 'RUNE',
  'S', 'SAGA', 'SAND', 'SEI', 'SKR', 'SKY', 'SNX', 'SOL', 'SOPH', 'SPX', 'STABLE', 'STBL', 'STRK', 'STX', 'SUI', 'SUPER', 'SUSHI', 'SYRUP',
  'TAO', 'TIA', 'TNSR', 'TRB', 'TRUMP', 'TRX', 'TURBO',
  'UMA', 'UNI', 'USELESS', 'USUAL',
  'VIRTUAL', 'VVV',
  'W', 'WCT', 'WIF', 'WLD', 'WLFI',
  'XAI', 'XLM', 'XMR', 'XPL', 'XRP', 'XTEN',
  'YGG',
  'ZEC', 'ZEN', 'ZETA', 'ZK', 'ZORA', 'ZRO',
  'AAOI', 'AAPL', 'ADVANTEST', 'AMAT', 'AMD', 'AMEC', 'AMZN', 'ANT', 'ARM', 'ASML', 'AVGO',
  'BABA', 'BB', 'BE', 'BIRD', 'BMNR', 'BOT', 'BX',
  'CAMBRICON', 'CBRS', 'COIN', 'COST', 'CRCL', 'CRWD', 'CRWV', 'CVX', 'CXMT',
  'DELL', 'DKNG', 'DRAM',
  'EBAY', 'EWJ', 'EWT', 'EWY', 'EWZ',
  'GEV', 'GIGADEV', 'GLW', 'GME', 'GOOGL',
  'HIMS', 'HOOD', 'HYUNDAI',
  'IBIDEN', 'IBM', 'ICE', 'INTC', 'IREN',
  'JIO',
  'KIOXIA', 'KORU', 'KSTR',
  'LITE', 'LLY', 'LRCX', 'LYTE',
  'MAGS', 'META', 'MINIMAX', 'MRNA', 'MRVL', 'MSFT', 'MSTR', 'MU', 'MUU',
  'NBIS', 'NCLD', 'NET', 'NFLX', 'NOK', 'NOW', 'NU', 'NVDA',
  'ORCL',
  'PANW', 'PLTR', 'PURRDAT',
  'QCOM', 'QNT',
  'RDDT', 'RELIANCE', 'RIVN', 'RKLB',
  'SAMSUNG', 'SHAZ', 'SHEIN', 'SKHY', 'SKHYNIX', 'SMH', 'SNDK', 'SNXX', 'SOFTBANK', 'SOXL', 'SOXS', 'SPCX', 'STRC',
  'TENCENT', 'TLT', 'TQQQ', 'TSLA', 'TSM', 'TTWO', 'TWST',
  'U', 'UMC', 'UNITREE', 'URNM', 'USAR',
  'WDC',
  'XBI', 'XLE',
  'ZHIPU', 'ZM',
  'BRENTOIL', 'COPPER', 'DIESEL', 'GOLD', 'NATGAS', 'PALLADIUM', 'PLATINUM', 'SILVER', 'WTIOIL',
  'JP225', 'KR200', 'NIFTY', 'SP500', 'XYZ100',
  'EURUSD', 'GBPUSD', 'USDJPY',
  'ACN', 'APP', 'COHR', 'KRE', 'MELI', 'RBLX', 'SMCI', 'SNOW', 'WULF',
])

const FOMO_ALIASES: Record<string, string> = {
  PEPE: 'KPEPE',
  SHIB: 'KSHIB',
  BONK: 'KBONK',
  FLOKI: 'KFLOKI',
  LUNC: 'KLUNC',
  NEIRO: 'KNEIRO',
  RNDR: 'RENDER',
}

/** Market slug FOMO actually lists, or null when that ticker is not a FOMO perp. */
export function fomoPerpSlug(symbol: string): string | null {
  const clean = symbol.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (clean.length < 1 || clean.length > 15) return null
  const market = FOMO_ALIASES[clean] ?? clean
  if (!FOMO_PERPS.has(market)) return null
  return market.toLowerCase()
}
