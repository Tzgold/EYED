import { useState } from 'react'
import { LICENSE_API_ORIGIN } from '../license/config'
import type { LicenseError } from '../license/service'
import { Wordmark } from './Mark'

const COPY: Record<LicenseError, string> = {
  malformed: 'Enter the license key from your receipt.',
  invalid: 'That key was not recognized.',
  revoked: 'This license is no longer active.',
  limit: 'This key is already in use on the maximum number of browsers. Free an old one from your Polar receipt, or contact support.',
  unavailable: 'The license server could not be reached. Try again in a moment.',
}

export function Activate({ notice }: { notice: 'none' | 'revoked' }) {
  const [key, setKey] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<LicenseError | null>(notice === 'revoked' ? 'revoked' : null)

  const activate = () => {
    if (pending) return
    setPending(true)
    setError(null)
    if (!chrome.runtime?.id) {
      setPending(false)
      setError('unavailable')
      return
    }
    chrome.runtime.sendMessage({ type: 'LICENSE_ACTIVATE', key }, (response: { ok?: boolean; error?: LicenseError } | undefined) => {
      setPending(false)
      if (chrome.runtime.lastError || !response?.ok) {
        setError(response?.error && response.error in COPY ? response.error : 'unavailable')
      }
    })
  }

  return (
    <main className="popup activate">
      <Wordmark />
      <h1>Unlock EYED</h1>
      <p>Enter the license key from your receipt. One payment covers the extension.</p>
      <label className="field">
        <span>License key</span>
        <input
          value={key}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="License key"
          onChange={(event) => setKey(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') activate()
          }}
        />
      </label>
      {error ? <p className="error">{COPY[error]}</p> : null}
      <button type="button" className="primary" disabled={pending || key.trim().length < 8} onClick={activate}>
        {pending ? 'Checking' : 'Activate'}
      </button>
      <p>
        No key yet? <a href={`${LICENSE_API_ORIGIN}/#pricing`}>Get lifetime access — $4</a>
      </p>
      <p>
        <a href={`${LICENSE_API_ORIGIN}/#faq`}>Key help</a>
      </p>
    </main>
  )
}
