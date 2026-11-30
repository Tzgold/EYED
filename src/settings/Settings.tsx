import { useState } from 'react'
import { brand, feedbackHref } from '../brand'
import { applyTemplate, templateFromPaste } from '../destinations/template'
import { listDestinations } from '../destinations/registry'
import { CHAIN_LABELS, ROUTABLE_CHAINS } from '../shared/chains'
import { DEFAULT_SETTINGS } from '../shared/settings'
import { addressStyle } from '../shared/address'
import type { ChainId, CustomTicker, DestinationId, NormalizedToken, Settings } from '../shared/types'
import { Activate } from '../ui/Activate'
import { Wordmark } from '../ui/Mark'
import { Select } from '../ui/Select'
import { Toggle } from '../ui/Toggle'
import { useEyedState } from '../ui/useEyedState'
import { useLicense } from '../ui/useLicense'
import '../ui/theme.css'

const sample: NormalizedToken = {
  symbol: 'SOL',
  name: 'Solana',
  chain: 'solana',
  address: 'So11111111111111111111111111111111111111112',
  coingeckoId: 'solana',
  confidence: 'high',
  source: 'catalog',
}

export function Settings() {
  const license = useLicense()
  const { settings, ready, update } = useEyedState()
  if (!license.ready || !ready || !settings) {
    return (
      <div className="settings">
        <Wordmark />
      </div>
    )
  }
  if (!license.allowed) {
    return (
      <div className="settings-gate">
        <Activate notice={license.notice} />
      </div>
    )
  }
  return <SettingsBody settings={settings} update={update} />
}

function SettingsBody({ settings, update }: { settings: Settings; update: (settings: Settings) => Promise<void> }) {
  const preview = settings.customDestinationTemplate
    ? applyTemplate(settings.customDestinationTemplate, sample)
    : null
  return (
    <main className="settings">
      <header>
        <Wordmark />
      </header>

      <section className="section">
        <h2>General</h2>
        <Toggle
          label="Extension enabled"
          hint="Turn detection off without uninstalling."
          checked={settings.enabled}
          onChange={(enabled) => void update({ ...settings, enabled })}
        />
        <Toggle
          label="Open in a new tab"
          hint="Keep the page you are reading."
          checked={settings.openInNewTab}
          onChange={(openInNewTab) => void update({ ...settings, openInNewTab })}
        />
        <Toggle
          label="Quick menu"
          hint="Ask before opening a confident match. Ambiguous tickers always ask."
          checked={settings.quickMenu}
          onChange={(quickMenu) => void update({ ...settings, quickMenu })}
        />
        <p className="hint">Shortcut: Alt+Shift+Y toggles detection. Change it in Chrome’s extension shortcuts.</p>
      </section>

      <section className="section">
        <h2>Destination</h2>
        <Toggle
          label="Usual chart"
          hint="Listed coins open on TradingView. Solana tokens open on Birdeye. Other contracts open on DexScreener. Turn this off to use one platform for every chain."
          checked={settings.useUsualVenue}
          onChange={(useUsualVenue) => void update({ ...settings, useUsualVenue })}
        />
        <label className="field">
          <span>Default</span>
          <Select
            label="Default destination"
            value={settings.defaultDestination}
            options={listDestinations().map((destination) => ({ value: destination.id, label: destination.label }))}
            onChange={(value) =>
              void update({
                ...settings,
                useUsualVenue: false,
                defaultDestination: value as DestinationId,
              })
            }
          />
        </label>
        <p className="hint">{listDestinations().find((item) => item.id === settings.defaultDestination)?.blurb}</p>
        <label className="field">
          <span>Add a terminal</span>
          <textarea
            value={settings.customDestinationTemplate}
            spellCheck={false}
            placeholder="Paste a coin link. Example: https://trade.example.com/solana/So11111111111111111111111111111111111111112"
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
        <p className="hint">
          Axiom, FOMO, Pump.fun, GMGN, and Padre are in the list. For any other site, paste a link to one coin. EYED keeps the path and swaps in the contract you click.
        </p>
        {settings.customDestinationTemplate && !preview ? (
          <p className="error">Use an https link. A pasted contract is replaced with {'{address}'}.</p>
        ) : null}
        {preview ? <p className="preview">A click on SOL would open {preview}</p> : null}
        {ROUTABLE_CHAINS.map((chain) => (
          <label className="field" key={chain}>
            <span>{CHAIN_LABELS[chain]}</span>
            <Select
              label={CHAIN_LABELS[chain]}
              value={settings.destinationByChain[chain] ?? ''}
              options={[
                { value: '', label: settings.useUsualVenue ? 'Usual venue' : 'Use default' },
                ...listDestinations()
                  .filter((item) => item.id !== 'custom')
                  .map((destination) => ({ value: destination.id, label: destination.label })),
              ]}
              onChange={(value) => {
                const destinationByChain = { ...settings.destinationByChain }
                if (!value) delete destinationByChain[chain]
                else destinationByChain[chain] = value as DestinationId
                void update({ ...settings, destinationByChain })
              }}
            />
          </label>
        ))}
      </section>

      <section className="section">
        <h2>Detection</h2>
        <Toggle
          label="Dollar tickers"
          hint="Mark $SOL, $PEPE, and similar symbols."
          checked={settings.detectDollarTickers}
          onChange={(detectDollarTickers) => void update({ ...settings, detectDollarTickers })}
        />
        <Toggle
          label="Plain tickers"
          hint="Mark bare symbols only when they are known and not ordinary words."
          checked={settings.detectBareTickers}
          onChange={(detectBareTickers) => void update({ ...settings, detectBareTickers })}
        />
        <Toggle
          label="Contract addresses"
          hint="Mark 0x addresses and Solana mints."
          checked={settings.detectAddresses}
          onChange={(detectAddresses) => void update({ ...settings, detectAddresses })}
        />
        <SymbolList
          label="Hidden symbols"
          symbols={settings.hiddenSymbols}
          onChange={(hiddenSymbols) => void update({ ...settings, hiddenSymbols })}
        />
        <CustomTickers
          tickers={settings.customTickers}
          onChange={(customTickers) => void update({ ...settings, customTickers })}
        />
      </section>

      <section className="section">
        <h2>Appearance</h2>
        <label className="field">
          <span>Icon visibility</span>
          <Select
            label="Icon visibility"
            value={settings.iconVisibility}
            options={[
              { value: 'always', label: 'Always visible' },
              { value: 'hover', label: 'Show when the ticker is hovered' },
            ]}
            onChange={(value) => void update({ ...settings, iconVisibility: value as Settings['iconVisibility'] })}
          />
        </label>
        <label className="field">
          <span>Icon size</span>
          <Select
            label="Icon size"
            value={settings.iconSize}
            options={[
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Medium' },
            ]}
            onChange={(value) => void update({ ...settings, iconSize: value as Settings['iconSize'] })}
          />
        </label>
        <p className="hint">The icon takes its stroke color from the surrounding text. The pupil stays the {brand.name} accent.</p>
      </section>

      <section className="section privacy">
        <h2>Privacy</h2>
        <p>Detection reads text already on the page and stays in this browser. The page, its address, and your wallet are not collected.</p>
        <p>Settings and tokens you open are stored locally with Chrome. Browsing history is not stored.</p>
        <p>An unrecognized ticker or an unlabeled contract is sent, by itself, to DexScreener’s public search after you click. That request needs no API key. Nothing is sent while the page is only being scanned.</p>
        <p>There is no {brand.name} account and no {brand.name} server.</p>
      </section>

      <p className="page-foot">
        <button
          type="button"
          className="text-button"
          onClick={() => {
            if (window.confirm(`Reset ${brand.name} settings on this browser?`)) void update(DEFAULT_SETTINGS)
          }}
        >
          Reset settings
        </button>
        {' · '}
        <a href={feedbackHref()}>Feedback</a>
        {' · '}
        {brand.version}
      </p>
    </main>
  )
}

function SymbolList({ label, symbols, onChange }: { label: string; symbols: string[]; onChange: (symbols: string[]) => void }) {
  const [value, setValue] = useState('')
  return (
    <div className="block">
      <div className="row-label">{label}</div>
      <form
        className="add-row"
        onSubmit={(event) => {
          event.preventDefault()
          const next = value.toUpperCase().trim()
          if (!/^[A-Z][A-Z0-9]{1,11}$/.test(next)) return
          onChange([...new Set([...symbols, next])])
          setValue('')
        }}
      >
        <input
          type="text"
          value={value}
          aria-label={label}
          placeholder="USD"
          onChange={(event) => setValue(event.target.value)}
        />
        <button className="ghost" type="submit">Add</button>
      </form>
      <div className="chips">
        {symbols.map((symbol) => (
          <span className="chip" key={symbol}>
            {symbol}
            <button type="button" aria-label={`Remove ${symbol}`} onClick={() => onChange(symbols.filter((item) => item !== symbol))}>
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

function CustomTickers({ tickers, onChange }: { tickers: CustomTicker[]; onChange: (tickers: CustomTicker[]) => void }) {
  const [symbol, setSymbol] = useState('')
  const [name, setName] = useState('')
  const [chain, setChain] = useState<ChainId | ''>('')
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  return (
    <div className="block">
      <div className="row-label">Custom tickers</div>
      <p>Add a symbol you want recognized before it is in the built-in list.</p>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault()
          const nextSymbol = symbol.toUpperCase().trim()
          if (!/^[A-Z][A-Z0-9]{1,9}$/.test(nextSymbol)) {
            setError('Use 2–10 letters or numbers.')
            return
          }
          const ticker: CustomTicker = { symbol: nextSymbol }
          if (name.trim()) ticker.name = name.trim()
          if (chain) ticker.chain = chain
          if (address.trim()) {
            const style = addressStyle(address.trim())
            if (!style) {
              setError('That address is not a valid EVM or Solana contract.')
              return
            }
            ticker.address = style === 'evm' ? address.trim().toLowerCase() : address.trim()
            if (!ticker.chain) ticker.chain = style === 'solana' ? 'solana' : 'ethereum'
          }
          onChange([...tickers, ticker])
          setSymbol('')
          setName('')
          setChain('')
          setAddress('')
          setError('')
        }}
      >
        <div className="add-row">
          <input type="text" aria-label="Custom symbol" placeholder="Symbol" value={symbol} onChange={(event) => setSymbol(event.target.value)} />
          <input type="text" aria-label="Custom name" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="add-row">
          <Select
            label="Custom chain"
            value={chain}
            options={[{ value: '', label: 'Chain' }, ...ROUTABLE_CHAINS.map((item) => ({ value: item, label: CHAIN_LABELS[item] }))]}
            onChange={(value) => setChain(value as ChainId | '')}
          />
          <input type="text" aria-label="Custom address" placeholder="Contract" value={address} onChange={(event) => setAddress(event.target.value)} />
          <button className="primary" type="submit">Add</button>
        </div>
      </form>
      {error ? <p className="error">{error}</p> : null}
      <ul className="custom-list">
        {tickers.map((ticker, index) => (
          <li key={`${ticker.symbol}-${ticker.chain ?? ''}-${ticker.address ?? index}`}>
            <span>
              {ticker.symbol}
              {ticker.name ? ` · ${ticker.name}` : ''}
              {ticker.chain ? ` · ${CHAIN_LABELS[ticker.chain]}` : ''}
            </span>
            <button type="button" className="text-button" onClick={() => onChange(tickers.filter((_, item) => item !== index))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
