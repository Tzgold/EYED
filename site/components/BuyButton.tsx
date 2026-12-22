'use client'

import { useState } from 'react'

export function BuyButton({
  label = 'Get EYED — $4',
  className = '',
  href = '',
}: {
  label?: string
  className?: string
  href?: string
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const classes = className ? `lime ${className}` : 'lime'

  if (href) {
    return (
      <span className="buy-slot">
        <a className={classes} href={href}>
          {label}
        </a>
      </span>
    )
  }

  const buy = async () => {
    if (pending) return
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/checkout', { method: 'POST' })
      const body = (await response.json().catch(() => null)) as { url?: string; error?: string } | null
      if (!response.ok || typeof body?.url !== 'string') {
        setError(
          body?.error === 'checkout_not_configured'
            ? 'Checkout is not configured yet. Add the Gumroad product link before taking payment.'
            : 'Checkout could not be opened. Try again.',
        )
        setPending(false)
        return
      }
      window.location.assign(body.url)
    } catch {
      setError('Checkout could not be opened. Try again.')
      setPending(false)
    }
  }

  return (
    <span className="buy-slot">
      <button type="button" className={classes} onClick={() => void buy()} disabled={pending}>
        {pending ? 'Opening checkout' : label}
      </button>
      {error ? <span className="form-error">{error}</span> : null}
    </span>
  )
}
