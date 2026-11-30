import { useState } from 'react'
import { feedbackHref } from '../brand'
import { isAllowedDestination } from '../destinations/allowlist'
import { listDestinations } from '../destinations/registry'
import { directChart, routeToken } from '../destinations/router'
import { templateFromPaste } from '../destinations/template'
import { CHAIN_LABELS } from '../shared/chains'
import { recentToToken } from '../shared/storage'
import type { Settings } from '../shared/types'
import { Activate } from '../ui/Activate'
import { Wordmark } from '../ui/Mark'
import { openDestination } from '../ui/open'
import { Select } from '../ui/Select'
import { Toggle } from '../ui/Toggle'
import { useEyedState } from '../ui/useEyedState'
import { useLicense } from '../ui/useLicense'
import '../ui/theme.css'

export function Popup() {
  const license = useLicense()
  const { settings, recent, ready, update, clearRecent } = useEyedState()
  if (!license.ready || !ready || !settings) {
    return (
      <div className="boot">
        <Wordmark />
      </div>
    )
  }
  if (!license.allowed) return <Activate notice={license.notice} />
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
          <div className="row-hint">The terminal or chart a ticker opens.</div>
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
      <label className="field">
        <span>Add a terminal</span>
        <input
          type="text"
          aria-label="Add a terminal"
          spellCheck={false}
          placeholder="Paste a coin link from the site you trade"
          value={settings.customDestinationTemplate}
          onChange={(event) => {
            const template = templateFromPaste(event.target.value)
            void update({
              ...settings,
              customDestinationTemplate: template,
              ...(template.includes('{address}')
                ? { useUsualVenue: false, defaultDestination: 'custom' as const }
                : {}),
            })
          }}
        />
      </label>
      {settings.customDestinationTemplate.includes('{address}') ? (
        <p className="hint">That link is saved. A click swaps in the contract and opens your terminal.</p>
      ) : (
        <p className="hint">If your site is not in the list, paste any coin page from it.</p>
      )}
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
          {recent.map((item) => (
            <button
              key={`${item.symbol}-${item.chain}-${item.address ?? ''}`}
              type="button"
              className="recent-item"
              onClick={() => {
                const token = recentToToken(item)
                const route = directChart(token, settings) ?? (settings.useUsualVenue ? routeToken(token, settings) : null)
                if (route && isAllowedDestination(route.url, settings.customDestinationTemplate)) openDestination(route.url)
              }}
            >
              <strong>{item.symbol}</strong>
              <span>{CHAIN_LABELS[item.chain]}</span>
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
