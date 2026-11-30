import type { ReactNode } from 'react'

export function Legal({
  title,
  lede,
  children,
}: {
  title: string
  lede: string
  children: ReactNode
}) {
  return (
    <main className="legal">
      <div className="wrap legal-col">
        <p className="kicker">LEGAL</p>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        <div className="legal-body">{children}</div>
      </div>
      <div className="legal-mint" aria-hidden="true" />
    </main>
  )
}
