import { BuyButton } from '../components/BuyButton'
import { ClickDemo } from '../components/ClickDemo'
import { FaqList } from '../components/FaqList'
import { LogoEye, Mark } from '../components/Mark'
import { Reveal } from '../components/Reveal'
import { HeroStage, HowPeek, Orbit, PlatformRow } from '../components/visuals'
import { gumroadCheckoutUrl } from '../lib/config'
import { policy } from '../lib/policy'

export default function HomePage() {
  const checkoutUrl = gumroadCheckoutUrl() ?? ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'EYED',
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Chrome',
    offers: { '@type': 'Offer', price: policy.priceUsd.toFixed(2), priceCurrency: 'USD' },
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero-band">
        <div className="wash wash-hero" aria-hidden="true" />
        <div className="wrap hero">
          <div className="hero-copy">
            <h1>
              See a ticker.
              <br />
              Go straight to it.
            </h1>
            <p className="lede">EYED helps you open cryptocurrency tickers directly on your preferred platform while browsing the web.</p>
            <div className="actions">
              <BuyButton href={checkoutUrl} />
              <a className="quiet" href="#how">
                <span className="play" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path d="M3 1.6v6.8L8.2 5Z" fill="#151715" />
                  </svg>
                </span>
                See how it works
              </a>
            </div>
            <div className="meta">
              <span>
                <Bolt /> One-time payment
              </span>
              <span>
                <Ring /> No subscription
              </span>
              <span>
                <Tile /> Chrome extension
              </span>
            </div>
          </div>
          <HeroStage />
        </div>
      </section>

      <section className="section-band" id="platforms">
        <div className="wash wash-right" aria-hidden="true" />
        <div className="wrap section">
          <div className="split">
            <Reveal>
              <h2>
                Skip the search.
                <br />
                Your platform. Your way.
              </h2>
              <p className="lede">Choose where EYED takes you when you spot a ticker.</p>
              <PlatformRow />
              <p className="also">Also Axiom, FOMO, Pump.fun, GMGN, Padre, CoinMarketCap, Binance, Coinbase, Jupiter, Uniswap, or a terminal you paste.</p>
            </Reveal>
            <Reveal delay={120}>
              <Orbit />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-band" id="features">
        <div className="wash wash-demo" aria-hidden="true" />
        <div className="wrap section">
          <div className="split feature-split">
            <Reveal>
              <h2>It takes one click.</h2>
              <p className="lede">From a ticker to your token — instantly.</p>
            </Reveal>
            <Reveal delay={100}>
              <ClickDemo />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="how-band" id="how">
        <div className="wrap section center how-section">
          <Reveal>
            <h2>A better way to follow a ticker.</h2>
          </Reveal>
          <Reveal delay={70}>
            <div className="compare">
              <div>
                <div className="compare-pill">Without EYED</div>
                <ol>
                  {['See ticker', 'Copy it', 'Open a new tab', 'Search', 'Find the token'].map((item, index) => (
                    <li key={item}>
                      <span>{index + 1}</span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="with">
                <div className="compare-pill on">With EYED</div>
                <ol>
                  <li>
                    <span>1</span>
                    See ticker
                  </li>
                  <li>
                    <span>2</span>
                    <em>
                      Click the <Mark size={18} />
                    </em>
                  </li>
                  <li>
                    <span>3</span>
                    Token opens
                  </li>
                </ol>
              </div>
            </div>
          </Reveal>
          <HowPeek />
        </div>
      </section>

      <section className="wrap section center price-section" id="pricing">
        <Reveal>
          <h2>One less thing to pay monthly for.</h2>
          <div className="price-card">
            <div className="price-top">
              <div className="price-brand">
                <span className="spark" aria-hidden="true" />
                <LogoEye size={108} />
                <strong>EYED</strong>
              </div>
              <div className="price-rule" />
              <div>
                <div className="price-num">
                  ${policy.priceUsd}
                  <small>One-time payment</small>
                </div>
                <ul className="checks">
                  <li><Check /> Lifetime access to the paid extension</li>
                  <li><Check /> Full functionality included</li>
                  <li><Check /> Future updates</li>
                  <li><Check /> No recurring billing</li>
                </ul>
              </div>
            </div>
            <BuyButton className="pill wide" href={checkoutUrl} label="Get Lifetime Access — $4" />
          </div>
          <p className="fine">ONE PAYMENT • NO SUBSCRIPTION</p>
        </Reveal>
      </section>

      <section className="wrap section center" id="faq">
        <Reveal>
          <div className="kicker">FAQ</div>
          <h2>Got questions?</h2>
          <p className="sub">Find answers to common questions below.</p>
          <FaqList />
        </Reveal>
      </section>
    </main>
  )
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="8" fill="#c8f25a" />
      <path d="M5 9.2 7.6 11.7 13 6.4" fill="none" stroke="#21481f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Bolt() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <path d="M8.2 1.4 3.2 8.2h3.3L6.2 13.6l5.6-7.2H8.4Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function Ring() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="7.5" cy="7.5" r="1.6" fill="currentColor" />
    </svg>
  )
}

function Tile() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
      <rect x="2" y="2" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2 5.5h11" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}
