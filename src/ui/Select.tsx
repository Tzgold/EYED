import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'

export interface SelectOption {
  value: string
  label: string
}

export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly SelectOption[]
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const current = options.find((option) => option.value === value)?.label ?? 'Choose'

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node
      if (root.current?.contains(target) || menu.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const popup = root.current?.closest('.popup') as HTMLElement | null
    const panel = menu.current
    if (!popup || !panel) return
    const previous = popup.style.minHeight
    const missing = panel.getBoundingClientRect().bottom + 12 - document.documentElement.clientHeight
    if (missing > 0) popup.style.minHeight = `${popup.getBoundingClientRect().height + missing}px`
    return () => {
      popup.style.minHeight = previous
    }
  }, [open, options.length])

  return (
    <div className={open ? 'picker open' : 'picker'} ref={root}>
      <button
        type="button"
        className="picker-button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((next) => !next)}
      >
        <span>{current}</span>
        <i aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <Menu
              id={menuId}
              label={label}
              value={value}
              options={options}
              anchor={root.current}
              menuRef={menu}
              onChange={(next) => {
                onChange(next)
                setOpen(false)
              }}
            />,
            document.body,
          )
        : null}
    </div>
  )
}

function Menu({
  id,
  label,
  value,
  options,
  anchor,
  menuRef,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: readonly SelectOption[]
  anchor: HTMLDivElement | null
  menuRef: RefObject<HTMLDivElement | null>
  onChange: (value: string) => void
}) {
  const [box, setBox] = useState({ top: 0, left: 0, width: 180 })

  useLayoutEffect(() => {
    const place = () => {
      const rect = anchor?.getBoundingClientRect()
      if (!rect) return
      const width = Math.max(rect.width, 188)
      const left = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8)
      setBox({ top: rect.bottom + 4, left, width })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [anchor, options.length])

  return (
    <div
      ref={menuRef}
      className="picker-menu"
      id={id}
      role="listbox"
      aria-label={label}
      style={{ top: box.top, left: box.left, width: box.width }}
    >
      {options.map((option) => (
        <button
          key={option.value || 'none'}
          type="button"
          role="option"
          aria-selected={option.value === value}
          className={option.value === value ? 'on' : ''}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
