'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

type Purchase =
  | { state: 'open' | 'expired' | 'confirmed' | 'failed' | 'unknown' | 'unavailable' | 'missing' }
  | { state: 'succeeded'; licenseKey: string | null }

export function SuccessPanel({ storeUrl, supportEmail }: { storeUrl: string; supportEmail: string }) {
  const params = useSearchParams()
  const checkoutId = params.get('checkout_id') ?? ''
  const [purchase, setPurchase] = useState<Purchase>({ state: checkoutId ? 'confirmed' : 'missing' })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!checkoutId) return
    let stopped = false
    let attempts = 0
    const pull = async () => {
      attempts += 1
      try {
        const response = await fetch(`/api/purchase?checkout_id=${encodeURIComponent(checkoutId)}`)
        const body = (await response.json()) as Purchase
        if (!stopped) setPurchase(body.state ? body : { state: 'unavailable' })
        if (!stopped && (body.state === 'confirmed' || (body.state === 'succeeded' && !body.licenseKey)) && attempts < 8) {
          window.setTimeout(() => void pull(), 2000)
        }
      } catch {
        if (!stopped) setPurchase({ state: 'unavailable' })
      }
    }
    void pull()
    return () => {
      stopped = true
    }
  }, [checkoutId])

  const copy = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const paid = purchase.state === 'succeeded'
  const key = paid ? purchase.licenseKey : null

  return (
    <main className="wrap success">
      <div className="success-col">
        {paid ? <CheckMark /> : null}
        <h1>{paid ? 'Your purchase is complete!' : 'No confirmed payment yet.'}</h1>
        <p className="success-lede">
          {paid
            ? "You're one step away from getting started."
            : purchase.state === 'open' || purchase.state === 'confirmed'
              ? 'Waiting for Polar to confirm the payment.'
              : purchase.state === 'unavailable'
                ? 'The payment could not be confirmed just now. Refresh this page in a moment.'
                : `A license key appears here only after Polar confirms the checkout.${supportEmail ? ` Write to ${supportEmail} from the address you paid with if you need the receipt.` : ''}`}
        </p>
        {paid ? (
          <>
            <div className="done-steps">
              <div className="done-step">
                <span className="done-glyph">
                  <KeyIcon />
                </span>
                <span>
                  Get your
                  <br />
                  license key
                </span>
              </div>
              <Arrow />
              <div className="done-step">
                <span className="done-glyph">
                  <ChromeLogo size={46} />
                </span>
                <span>Install EYED</span>
              </div>
              <Arrow />
              <div className="done-step">
                <span className="done-glyph">
                  <span className="done-ico-ok">
                    <Tick />
                  </span>
                </span>
                <span>Activate</span>
              </div>
            </div>
            <div className="done-actions">
              <button type="button" className="lime pill" disabled={!key} onClick={() => key && void copy(key)}>
                {copied ? 'Copied' : key ? 'Copy License Key' : 'Getting your key'}
                <CopyIcon />
              </button>
              {storeUrl ? (
                <a className="ink pill" href={storeUrl}>
                  <ChromeLogo size={18} />
                  Install on Chrome
                </a>
              ) : (
                <button type="button" className="ink pill" disabled title="The Chrome Web Store listing is not published yet.">
                  <ChromeLogo size={18} />
                  Install on Chrome
                </button>
              )}
            </div>
            {!key ? <p className="note">Payment is confirmed. The key is still on its way. Refresh, or take it from the Polar receipt.</p> : null}
            <p className="done-help">
              Need help? <a href="/#faq">Visit our FAQ →</a>
            </p>
          </>
        ) : null}
      </div>
    </main>
  )
}

function CheckMark() {
  return (
    <div className="done-check" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 36 36">
        <path d="M8 18.5 15 25.5 28 11" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="done-splash">
        <i />
        <i />
        <i />
      </span>
    </div>
  )
}

function Arrow() {
  return (
    <svg className="done-arrow" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M4 9h10M10 5l4 4-4 4" fill="none" stroke="#b7bdb6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function KeyIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <g transform="rotate(-38 17 17)" fill="none" stroke="#8ed63a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="17" r="4.2" />
        <path d="M16 17h12" />
        <path d="M23 17v3.2" />
        <path d="M27 17v2.4" />
      </g>
    </svg>
  )
}

function Tick() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path d="M5 11.5 9 15.5 17 7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChromeLogo({ size }: { size: number }) {
  return <img src="/brands/chrome.svg" alt="" width={size} height={size} />
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="5" y="5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 11H3.2A1.2 1.2 0 0 1 2 9.8V3.2A1.2 1.2 0 0 1 3.2 2h6.6A1.2 1.2 0 0 1 11 3.2V4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

