import { brand, eyePath } from '../brand'

export function EyeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d={eyePath} fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
      <circle cx="8" cy="8.05" r="1.45" fill={brand.colors.accent} />
    </svg>
  )
}

export function Wordmark() {
  return (
    <div className="wordmark">
      <EyeMark />
      <div>
        <div className="name">{brand.name}</div>
        <div className="tagline">{brand.tagline}</div>
      </div>
    </div>
  )
}
