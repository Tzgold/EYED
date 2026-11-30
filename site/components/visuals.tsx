import { Mark } from './Mark'

export function BrowserChrome() {
  return (
    <div className="chrome" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  )
}

export function Ambient() {
  return (
    <svg className="swirl" viewBox="0 0 760 680" aria-hidden="true">
      <path d="M120 470C40 340 90 180 250 130c150-48 250 10 360-8 150-24 210 90 170 210-36 110-150 200-300 214C280 562 190 580 120 470Z" fill="#d7f3e4" />
      <path d="M430 90c150-40 280 40 270 170-8 110-120 170-230 130-90-32-130-90-110-180 16-70 40-100 70-120Z" fill="#f3fbf6" />
      <path d="M500 430c70-20 140 10 150 70 8 50-30 100-100 108-80 8-150-30-150-90 0-40 40-70 100-88Z" fill="#e7f7a8" opacity="0.55" />
      <path d="M30 250C180 60 360 40 700 170" fill="none" stroke="#7ecfb0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 390C200 180 420 150 740 300" fill="none" stroke="#c6ecd8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M160 560C300 430 480 400 700 470" fill="none" stroke="#b7e6cf" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function HowPeek() {
  return (
    <div className="peek">
      <svg className="peek-blob" viewBox="0 0 1280 560" aria-hidden="true">
        <path d="M40 340C90 160 280 60 520 88c200 24 320-30 490 24 210 66 280 210 150 290-120 74-340 60-560 66C300 480 0 450 40 340Z" fill="#d7f4e6" />
        <path d="M700 40c230 6 420 110 460 220 16 42-28 54-86 32-190-70-350-78-460-6-52 34-86 10-74-54 16-80 80-170 160-192Z" fill="#f7fcf9" />
        <ellipse cx="1040" cy="168" rx="110" ry="54" fill="#e7f8a4" opacity="0.8" />
        <ellipse cx="220" cy="300" rx="90" ry="46" fill="#eefaf4" />
        <path d="M80 380C300 200 560 160 1120 280" fill="none" stroke="#6ec9aa" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M160 430C380 300 640 270 1080 360" fill="none" stroke="#c6edd9" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M900 78c70 20 118 58 108 108" fill="none" stroke="#b7e6ce" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="browser peek-browser">
        <BrowserChrome />
        <div className="peek-row">
          <span className="eth-pill">$ETH</span>
          <svg className="peek-line" width="84" height="16" viewBox="0 0 84 16" aria-hidden="true">
            <path d="M2 8h68" stroke="#c5cdc4" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M62 3.2 74 8 62 12.8" fill="none" stroke="#c5cdc4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="peek-eye">
            <Mark size={68} />
            <Pointer />
            <span className="peek-spark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}

export function Pointer() {
  return (
    <svg className="pointer" width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
      <path d="M1.2 1.2 1.2 14.2 4.7 11.2 7.1 16.4 9.2 15.5 6.8 10.2 11.4 9.8Z" fill="#151715" />
    </svg>
  )
}

export function TokenPopup({
  name,
  symbol,
  logo,
  label,
  href,
}: {
  name: string
  symbol: string
  logo: string
  label: string
  href?: string
}) {
  const action = (
    <>
      {label} <span>→</span>
    </>
  )
  return (
    <div className="pop">
      <div className="pop-top">
        <img src={logo} alt="" width={28} height={28} />
        <div>
          <strong>{name}</strong>
          <em>{symbol}</em>
        </div>
      </div>
      {href ? (
        <a className="pop-go" href={href}>
          {action}
        </a>
      ) : (
        <div className="pop-go">{action}</div>
      )}
    </div>
  )
}

export function HeroStage() {
  return (
    <div className="stage">
      <Ambient />
      <div className="browser-wrap">
        <div className="browser">
          <BrowserChrome />
          <div className="page-copy">
            <div className="ghost-line" />
            <div className="ghost-line mid" />
            <p>
              Bitcoin is moving again. <span className="ticker">$BTC</span>
              <span className="eye-btn" aria-hidden="true">
                <Mark size={18} />
                <Pointer />
              </span>{' '}
              and <span className="ticker quiet-ticker">$ETH</span> are getting attention.
            </p>
            <div className="ghost-line" />
            <div className="ghost-line mid" />
            <div className="ghost-line short" />
          </div>
        </div>
        <div className="pop-float" aria-hidden="true">
          <TokenPopup name="Bitcoin" symbol="BTC" logo="/brands/bitcoin.svg" label="Open on DexScreener" />
        </div>
      </div>
    </div>
  )
}

export function MiniBrowse() {
  return (
    <div className="browser mini">
      <BrowserChrome />
      <div className="page-copy">
        <div className="ghost-line" />
        <div className="ghost-line mid" />
        <div className="ghost-line short" />
      </div>
    </div>
  )
}

export function MiniSpot() {
  return (
    <div className="browser mini">
      <BrowserChrome />
      <div className="page-copy spot-copy">
        <div className="ghost-line short" />
        <p className="spot-line">
          <span className="ticker">$BTC</span>
          <span className="eye-btn" aria-hidden="true">
            <Mark size={20} />
            <Pointer />
          </span>
        </p>
      </div>
    </div>
  )
}

export function MiniOpen() {
  return (
    <div className="browser mini">
      <BrowserChrome />
      <div className="page-copy chart-copy">
        <span className="chart-badge" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <path d="M1 11 4.2 7.2 6.4 8.6 10 3.2 13 4.4" fill="none" stroke="#fff" strokeWidth="1.4" />
          </svg>
        </span>
        <svg className="chart" viewBox="0 0 210 86" aria-hidden="true">
          <path d="M0 62C28 60 36 34 62 40s38-24 62-16 40-18 86-28V86H0Z" fill="#e8f8ef" />
          <path d="M0 62C28 60 36 34 62 40s38-24 62-16 40-18 86-28" fill="none" stroke="#151715" strokeWidth="1.8" />
        </svg>
      </div>
    </div>
  )
}

const shown = [
  { name: 'DexScreener', src: '/brands/dexscreener.svg', plate: true },
  { name: 'TradingView', src: '/brands/tradingview.svg', plate: false },
  { name: 'Birdeye', src: '/brands/birdeye.png', plate: false },
  { name: 'GeckoTerminal', src: '/brands/geckoterminal.svg', plate: false },
  { name: 'CoinGecko', src: '/brands/coingecko.svg', plate: false },
] as const

export function PlatformRow() {
  return (
    <div className="platforms">
      {shown.map((item) => (
        <figure key={item.name}>
          <span className={item.plate ? 'logo-plate' : item.name === 'Birdeye' ? 'logo-app' : 'logo-mark'}>
            <img src={item.src} alt="" />
          </span>
          <figcaption>{item.name}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export function Orbit() {
  return (
    <div className="orbit" role="img" aria-label="EYED connected to DexScreener, TradingView, Birdeye, and GeckoTerminal">
      <svg className="orbit-lines" viewBox="0 0 520 480" aria-hidden="true">
        <ellipse cx="260" cy="246" rx="210" ry="150" fill="#e5f6ed" />
        <ellipse cx="300" cy="210" rx="120" ry="90" fill="#f4fbf7" />
        <ellipse cx="180" cy="300" rx="70" ry="48" fill="#e8f8b4" opacity="0.65" />
        <ellipse cx="260" cy="236" rx="214" ry="122" fill="none" stroke="#6ec9aa" strokeWidth="1.6" />
        <ellipse cx="260" cy="236" rx="150" ry="188" fill="none" stroke="#b5e6d0" strokeWidth="1.5" transform="rotate(-28 260 236)" />
        <ellipse cx="260" cy="236" rx="96" ry="150" fill="none" stroke="#d5f2e4" strokeWidth="1.4" transform="rotate(18 260 236)" />
      </svg>
      <div className="orbit-core">
        <Mark size={112} tone="lime" />
      </div>
      <img className="sat sat-tv" src="/brands/tradingview.svg" alt="" />
      <img className="sat sat-bird" src="/brands/birdeye.png" alt="" />
      <img className="sat sat-gecko" src="/brands/geckoterminal.svg" alt="" />
      <span className="sat sat-dex">
        <img src="/brands/dexscreener.svg" alt="" />
      </span>
    </div>
  )
}

export function DestinationLink() {
  return (
    <div className="dest-link" aria-hidden="true">
      <span className="orbit-core mini-core">
        <Mark size={26} />
      </span>
      <svg width="72" height="24" viewBox="0 0 72 24">
        <path d="M2 12h58" stroke="#65d6b0" strokeWidth="1.4" />
        <path d="M52 6l10 6-10 6" fill="none" stroke="#65d6b0" strokeWidth="1.4" />
      </svg>
      <img src="/brands/tradingview.svg" alt="" width={34} height={34} />
    </div>
  )
}

export function QuietFlow() {
  return (
    <div className="quiet-flow" aria-hidden="true">
      <span>Copy</span>
      <i />
      <span>Search</span>
      <i />
      <span className="kept">
        <Mark size={14} /> Open
      </span>
    </div>
  )
}
