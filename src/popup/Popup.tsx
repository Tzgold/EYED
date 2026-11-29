import { useState } from 'react'
import { feedbackHref } from '../brand'
import { isAllowedDestination } from '../destinations/allowlist'
import { listDestinations } from '../destinations/registry'
import { routeToken } from '../destinations/router'
import { CHAIN_LABELS } from '../shared/chains'
import { recentToToken } from '../shared/storage'
import type { Settings } from '../shared/types'
import { Wordmark } from '../ui/Mark'
import { openDestination } from '../ui/open'
import { Select } from '../ui/Select'
import { Toggle } from '../ui/Toggle'
import { useEyedState } from '../ui/useEyedState'
import '../ui/theme.css'

export function Popup() {
  const { settings, recent, ready, update, clearRecent } = useEyedState()
  if (!ready || !settings) {
    return (
      <div className="boot">
        <Wordmark />
      </div>
    )
  }
  return <PopupBody settings={settings} recent={recent} update={update} clearRecent={clearRecent} />
}

function PopupBody({
  settings,
  recent,
  update,
  clearRecent,
}: {
  settings: Settings
  recent: ReturnType<typeof useEyedState>['recent']
  update: (settings: Settings) => Promise<void>
  clearRecent: () => Promise<void>
}) {
  const [clearing, setClearing] = useState(false)
  return (
    <main className="popup">
      <header>
        <Wordmark />
      </header>
      <Toggle
        label="Detection"
        hint="Mark tickers on pages you read."
        checked={settings.enabled}
        onChange={(enabled) => void update({ ...settings, enabled })}
      />
      <div className="row destination-row">
        <div className="row-copy">
          <div className="row-label">Destination</div>
          <div className="row-hint">Where a ticker opens.</div>
        </div>
        <Select
          label="Destination"
          value={settings.useUsualVenue ? 'usual' : settings.defaultDestination}
          options={[
            { value: 'usual', label: 'Usual venue' },
            ...listDestinations().map((destination) => ({ value: destination.id, label: destination.label })),
          ]}
          onChange={(value) => {
            if (value === 'usual') {
              void update({ ...settings, useUsualVenue: true })
              return
            }
            void update({
              ...settings,
              useUsualVenue: false,
              defaultDestination: value as Settings['defaultDestination'],
            })
          }}
        />
      </div>
      <Toggle
        label="Plain tickers"
        hint="Mark BTC as well as $BTC when the symbol is unambiguous."
        checked={settings.detectBareTickers}
        onChange={(detectBareTickers) => void update({ ...settings, detectBareTickers })}
      />
      <Toggle
        label="Contract addresses"
        hint="Mark EVM and Solana addresses."
        checked={settings.detectAddresses}
        onChange={(detectAddresses) => void update({ ...settings, detectAddresses })}
      />
      {recent.length > 0 ? (
        <section>
          <div className="recent-head">
            <div className="kicker">Recently opened</div>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setClearing(true)
                void clearRecent().finally(() => setClearing(false))
              }}
            >
              {clearing ? 'Clearing' : 'Clear'}
            </button>
          </div>
          {recent.map((token) => (
            <button
              key={`${token.symbol}-${token.chain}-${token.address ?? ''}`}
              type="button"
              className="recent-item"
              onClick={() => {
                const route = routeToken(recentToToken(token), settings)
                if (isAllowedDestination(route.url, settings.customDestinationTemplate)) openDestination(route.url)
              }}
            >
              <strong>{token.symbol}</strong>
              <span>{CHAIN_LABELS[token.chain]}</span>
            </button>
          ))}
        </section>
      ) : null}
      <footer className="footer">
        <a
          href="settings.html"
          onClick={(event) => {
            if (typeof chrome !== 'undefined' && chrome.runtime?.id) {
              event.preventDefault()
              void chrome.runtime.openOptionsPage()
            }
          }}
        >
          Settings
        </a>
        <a href={feedbackHref()}>Feedback</a>
      </footer>
    </main>
  )
}
