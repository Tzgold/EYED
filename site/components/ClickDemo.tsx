'use client'

import { useState } from 'react'
import { previewCharts } from '../lib/destinations'
import { Mark } from './Mark'
import { Ambient, BrowserChrome, Pointer, TokenPopup } from './visuals'

export function ClickDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="stage demo-stage">
      <Ambient />
      <div className="browser-wrap">
        <div className="browser">
          <BrowserChrome />
          <div className="page-copy">
            <div className="ghost-line" />
            <p>
              Ethereum is gaining attention. <span className="ticker">$ETH</span>
              <button
                type="button"
                className="eye-btn"
                aria-pressed={open}
                aria-label="Show the EYED preview"
                onClick={() => setOpen((value) => !value)}
              >
                <Mark size={18} />
                <Pointer />
              </button>{' '}
              and <span className="ticker quiet-ticker">$SOL</span> are on the rise.
            </p>
            <div className="ghost-line mid" />
            <div className="ghost-line short" />
          </div>
        </div>
        {open ? (
          <div className="pop-float">
            <TokenPopup name="Ethereum" symbol="ETH" logo="/brands/ethereum.svg" label="Open on TradingView" href={previewCharts.ETH} />
            <p className="note demo-note">This preview opens the real TradingView chart. It does not buy the token.</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
