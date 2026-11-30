import { brand, brandLogoUrl } from '../brand'

export function EyeMark({ size = 28 }: { size?: number }) {
  return <img src={brandLogoUrl()} width={size} height={size} alt="" />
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
