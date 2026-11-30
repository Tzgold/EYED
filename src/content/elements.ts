import { brand } from '../brand'
import { eyeMarkup, tokenCss } from './styles'

type ActivateHandler = (element: HTMLElement) => void

const handlers: { activate: ActivateHandler | null } = { activate: null }

export function setActivateHandler(handler: ActivateHandler | null): void {
  handlers.activate = handler
}

export function canUseCustomElements(): boolean {
  try {
    return (
      typeof customElements !== 'undefined' &&
      customElements !== null &&
      typeof customElements.get === 'function' &&
      typeof customElements.define === 'function'
    )
  } catch {
    return false
  }
}

export function defineEyedElements(): boolean {
  if (!canUseCustomElements()) return false
  try {
    if (customElements.get(brand.element)) return true
    customElements.define(brand.element, EyedToken)
    return true
  } catch {
    return false
  }
}

class EyedToken extends HTMLElement {
  connectedCallback(): void {
    if (this.shadowRoot) return
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${tokenCss}</style><slot></slot><button type="button">${eyeMarkup()}</button>`
    const button = root.querySelector('button')
    if (!button) return
    this.syncLabel(button)
    const open = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      handlers.activate?.(this)
    }
    button.addEventListener('click', open)
    this.addEventListener('click', (event) => {
      if (event.composedPath().includes(button)) return
      open(event)
    })
  }

  attributeChangedCallback(name: string): void {
    if (name !== 'data-label') return
    const button = this.shadowRoot?.querySelector('button')
    if (button) this.syncLabel(button)
  }

  static get observedAttributes(): string[] {
    return ['data-label']
  }

  private syncLabel(button: HTMLButtonElement): void {
    const label = this.getAttribute('data-label') || 'Open token'
    button.setAttribute('aria-label', label)
    button.title = label
  }
}
