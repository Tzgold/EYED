'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BuyButton } from './BuyButton'
import { Mark } from './Mark'

const links = [
  ['Platforms', '/#platforms'],
  ['Features', '/#features'],
  ['How it works', '/#how'],
  ['Pricing', '/#pricing'],
  ['FAQ', '/#faq'],
] as const

export function Header({ checkoutUrl = '' }: { checkoutUrl?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <Mark size={26} />
          EYED
        </Link>
        <nav className={open ? 'links open' : 'links'} aria-label="Page">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-end">
          <BuyButton href={checkoutUrl} />
          <button type="button" className="menu" aria-expanded={open} aria-label="Menu" onClick={() => setOpen((value) => !value)}>
            <MenuMark />
          </button>
        </div>
      </div>
    </header>
  )
}

function MenuMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function Footer({ support, store }: { support: string; store: string }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div>
          <Link href="/" className="brand">
            <Mark size={26} />
            EYED
          </Link>
          <p>A simpler way to open crypto tickers while you browse.</p>
        </div>
        <nav aria-label="Footer">
          {links.map(([label, href]) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refund">Refunds</Link>
          {support ? <a href={`mailto:${support}`}>Support</a> : null}
          {store ? <a href={store}>Chrome Web Store</a> : null}
        </nav>
      </div>
    </footer>
  )
}
