import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: '#fafaf8',
          color: '#151715',
          padding: 80,
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 6 }}>EYED</div>
        <div style={{ fontSize: 68, lineHeight: 1, marginTop: 20, letterSpacing: -2 }}>See a ticker. Go straight to it.</div>
      </div>
    ),
    size,
  )
}
