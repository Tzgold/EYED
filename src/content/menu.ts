import { brand, brandLogoUrl } from '../brand'
import { isAllowedDestination } from '../destinations/allowlist'
import { directChart, routeToken } from '../destinations/router'
import type { MenuModel, MenuRow } from './menu-model'
import { menuCss } from './styles'
import type { Settings } from '../shared/types'

export interface MenuActions {
  open(url: string, token?: MenuRow['token']): void
  copy(text: string): Promise<boolean>
  template(): string
}

export class MenuController {
  private host: HTMLElement | null = null
  private onKey: ((event: KeyboardEvent) => void) | null = null
  private onPointer: ((event: MouseEvent) => void) | null = null
  private generation = 0

  constructor(private readonly actions: MenuActions) {}

  show(anchor: HTMLElement, model: MenuModel, settings: Settings): number {
    this.close()
    const generation = this.generation
    const doc = anchor.ownerDocument
    const host = createHost(doc)
    host.setAttribute('data-eyed-ui', '')
    const root = mountRoot(host)
    root.append(styleNode(doc, menuCss), renderPanel(doc, model, (row) => this.choose(row, settings)))
    doc.documentElement.append(host)
    this.host = host
    place(host, anchor)
    this.onKey = (event) => {
      if (event.key === 'Escape') this.close()
    }
    this.onPointer = (event) => {
      const path = event.composedPath()
      if (this.host && (path.includes(this.host) || path.includes(anchor))) return
      this.close()
    }
    doc.addEventListener('keydown', this.onKey, true)
    doc.addEventListener('mousedown', this.onPointer, true)
    const first = root.querySelector('button')
    first?.focus()
    return generation
  }

  isCurrent(generation: number): boolean {
    return generation === this.generation && this.host !== null
  }

  close(): void {
    this.generation += 1
    const doc = this.host?.ownerDocument
    if (doc && this.onKey) doc.removeEventListener('keydown', this.onKey, true)
    if (doc && this.onPointer) doc.removeEventListener('mousedown', this.onPointer, true)
    this.host?.remove()
    this.host = null
    this.onKey = null
    this.onPointer = null
  }

  private choose(row: MenuRow, settings: Settings): void {
    if (row.copyText) {
      void this.actions.copy(row.copyText).then((ok) => {
        const root = this.host?.shadowRoot ?? this.host
        if (!ok || !root) return
        const button = root.querySelector(`[data-row="${cssEscape(row.id)}"] .name`)
        if (button) button.textContent = 'Copied'
      })
      return
    }
    const chart = row.token ? directChart(row.token, settings) : null
    const fallback = row.token && settings.useUsualVenue ? routeToken(row.token, settings).url : undefined
    const url = row.url ?? chart?.url ?? fallback
    if (!url || !isAllowedDestination(url, this.actions.template())) return
    this.actions.open(url, row.token)
    this.close()
  }
}

function createHost(doc: Document): HTMLElement {
  try {
    return doc.createElement(brand.menuElement)
  } catch {
    return doc.createElement('div')
  }
}

function mountRoot(host: HTMLElement): ShadowRoot | HTMLElement {
  try {
    return host.attachShadow({ mode: 'open' })
  } catch {
    return host
  }
}

function renderPanel(doc: Document, model: MenuModel, onRow: (row: MenuRow) => void): HTMLElement {
  const panel = doc.createElement('div')
  panel.className = 'panel'
  panel.setAttribute('role', 'menu')
  panel.setAttribute('aria-label', model.title)
  const head = doc.createElement('div')
  head.className = 'head'
  const logo = doc.createElement('img')
  logo.className = 'brand-mark'
  logo.alt = ''
  logo.src = brandLogoUrl()
  const copy = doc.createElement('div')
  const title = doc.createElement('div')
  title.className = 'title'
  title.textContent = model.title
  const sub = doc.createElement('div')
  sub.className = 'sub'
  sub.textContent = model.subtitle
  copy.append(title, sub)
  head.append(logo, copy)
  panel.append(head)
  if (model.status) {
    const status = doc.createElement('div')
    status.className = 'status'
    status.textContent = model.status
    panel.append(status)
  }
  for (const row of model.rows) {
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = row.monogram ? 'row' : 'row plain'
    button.dataset.row = row.id
    button.setAttribute('role', 'menuitem')
    if (row.monogram) {
      if (row.token?.logoUrl) {
        const image = doc.createElement('img')
        image.className = 'logo'
        image.alt = ''
        image.referrerPolicy = 'no-referrer'
        image.src = row.token.logoUrl
        image.addEventListener('error', () => image.replaceWith(monogramNode(doc, row.monogram ?? '?')))
        button.append(image)
      } else {
        button.append(monogramNode(doc, row.monogram))
      }
    }
    const text = doc.createElement('span')
    const name = doc.createElement('div')
    name.className = 'name'
    name.textContent = row.label
    const detail = doc.createElement('div')
    detail.className = 'detail'
    detail.textContent = row.detail
    text.append(name, detail)
    button.append(text)
    button.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      onRow(row)
    })
    panel.append(button)
  }
  return panel
}

function monogramNode(doc: Document, letter: string): HTMLElement {
  const mark = doc.createElement('span')
  mark.className = 'mark'
  mark.textContent = letter
  return mark
}

function styleNode(doc: Document, css: string): HTMLStyleElement {
  const style = doc.createElement('style')
  style.textContent = css
  return style
}

function place(host: HTMLElement, anchor: HTMLElement): void {
  const button = anchor.shadowRoot?.querySelector('button') ?? anchor
  const rect = button.getBoundingClientRect()
  host.style.setProperty('position', 'fixed', 'important')
  host.style.setProperty('z-index', '2147483646', 'important')
  host.style.setProperty('left', '0', 'important')
  host.style.setProperty('top', '0', 'important')
  const panel = (host.shadowRoot ?? host).querySelector('.panel') as HTMLElement | null
  const width = panel?.offsetWidth ?? 292
  const height = panel?.offsetHeight ?? 180
  const margin = 8
  let top = rect.bottom + 6
  if (top + height > window.innerHeight - margin) top = Math.max(margin, rect.top - height - 6)
  let left = rect.left
  if (left + width > window.innerWidth - margin) left = window.innerWidth - width - margin
  host.style.setProperty('left', `${Math.max(margin, left)}px`, 'important')
  host.style.setProperty('top', `${top}px`, 'important')
}

function cssEscape(value: string): string {
  return typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(value) : value.replace(/[^a-zA-Z0-9_-]/g, '')
}
