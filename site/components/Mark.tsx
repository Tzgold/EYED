export function Mark({ size = 22, tone = 'dark' }: { size?: number; tone?: 'dark' | 'lime' }) {
  return (
    <img
      className="eyed-mark"
      src={tone === 'lime' ? '/brand/eyed-icon-lime.png' : '/brand/eyed-icon.png'}
      alt=""
      width={size}
      height={size}
    />
  )
}

export function LogoEye({ size = 84 }: { size?: number }) {
  return <Mark size={size} />
}
