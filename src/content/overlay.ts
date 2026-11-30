import { eyeMarkup } from './styles'
import { cashtagFromHref, hashtagFromHref, isProfileHref } from './hit'
import { createDetectIndex, findCandidates } from '../detection/ticker'
import { shouldSkipElement, shouldSkipText } from './skip'
import type { Candidate } from '../shared/types'
import type { ScanSession } from './scanner'

export function prefersOverlay(hostname: string): boolean {
  return /(^|\.)(x\.com|twitter\.com)$/i.test(hostname)
}

export interface Overlay {
  scan(root: Node, session: ScanSession): void
  clear(): void
  stop(): void
}

export function createOverlay(
  doc: Document,
  onOpen: (anchor: HTMLElement, text: string, context: string) => void,
): Overlay {
  const layer = doc.createElement('div')
  layer.dataset.eyedLayer = ''
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483646',
    pointerEvents: 'none',
  })
  ;(doc.documentElement ?? doc.body).append(layer)

  const pins: Pin[] = []
  let generation = 0
  let frame = 0

  const place = () => {
    frame = 0
    for (let index = pins.length - 1; index >= 0; index -= 1) {
      const pin = pins[index]
      if (!pin || !pin.node.isConnected || pin.node.data.slice(pin.start, pin.end) !== pin.text) {
        pin?.button.remove()
        pins.splice(index, 1)
        continue
      }
      const rect = pin.range.getClientRects()[0]
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        pin.button.hidden = true
        continue
      }
      pin.button.hidden = false
      pin.button.style.left = `${Math.round(rect.right + 2)}px`
      pin.button.style.top = `${Math.round(rect.top + (rect.height - 16) / 2)}px`
    }
  }

  const schedule = () => {
    if (!frame) frame = doc.defaultView?.requestAnimationFrame(place) ?? 0
  }

  const onScroll = () => schedule()
  doc.addEventListener('scroll', onScroll, true)
  doc.defaultView?.addEventListener('resize', onScroll)

  function drop(node?: Text) {
    for (let index = pins.length - 1; index >= 0; index -= 1) {
      const pin = pins[index]
      if (node && pin.node !== node) continue
      pin.button.remove()
      pins.splice(index, 1)
    }
  }

  function pinNode(node: Text, session: ScanSession) {
    if (session.processed.get(node) === session.generation) return
    if (shouldSkipText(node) || node.data.length > 50_000) {
      session.processed.set(node, session.generation)
      return
    }
    const parent = node.parentElement
    if (!parent || skipChrome(parent)) return
    drop(node)
    const context = tweetContext(parent)
    const matches = findCandidates(node.data, createDetectIndex(session.settings), context)
    const linked = linkMatch(node, session, context)
    if (linked && !matches.some((match) => match.start === linked.start && match.end === linked.end)) {
      matches.unshift(linked)
    }
    if (matches.length === 0) {
      session.processed.set(node, session.generation)
      return
    }
    const room = session.cap - pins.length
    for (const match of matches.slice(0, Math.max(room, 0))) {
      const range = doc.createRange()
      try {
        range.setStart(node, match.start)
        range.setEnd(node, match.end)
      } catch {
        continue
      }
      const button = doc.createElement('button')
      button.type = 'button'
      button.dataset.eyedPin = ''
      button.innerHTML = eyeMarkup
      button.title = 'Open ticker'
      button.setAttribute('aria-label', 'Open ticker')
      Object.assign(button.style, pinStyle)
      button.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        if (node.data.slice(match.start, match.end) !== match.text) {
          button.remove()
          return
        }
        onOpen(parent, match.text, context)
      })
      layer.append(button)
      pins.push({ node, range, button, text: match.text, start: match.start, end: match.end })
    }
    session.processed.set(node, session.generation)
    schedule()
  }

  function scan(root: Node, session: ScanSession) {
    if (!session.settings.enabled) return
    if (generation !== session.generation) {
      drop()
      generation = session.generation
    }
    const nodes = root instanceof Text ? [root] : collect(root, session)
    for (const node of nodes) {
      if (pins.length >= session.cap) break
      pinNode(node, session)
    }
  }

  return {
    scan,
    clear() {
      drop()
      generation = 0
    },
    stop() {
      doc.removeEventListener('scroll', onScroll, true)
      doc.defaultView?.removeEventListener('resize', onScroll)
      if (frame) doc.defaultView?.cancelAnimationFrame(frame)
      layer.remove()
      drop()
    },
  }
}

interface Pin {
  node: Text
  range: Range
  button: HTMLButtonElement
  text: string
  start: number
  end: number
}

function skipChrome(element: HTMLElement): boolean {
  if (element.closest('[data-testid="User-Name"], [data-testid="UserAvatar"]')) return true
  const link = element.closest('a, [role="link"]')
  return link instanceof HTMLElement && isProfileHref(link.getAttribute('href') ?? '')
}

function tweetContext(element: HTMLElement): string {
  const tweet = element.closest('article')?.querySelector('[data-testid="tweetText"]')
  const text = tweet?.textContent || element.parentElement?.textContent || element.textContent || ''
  return text.length <= 700 ? text : text.slice(0, 700)
}

function linkMatch(node: Text, session: ScanSession, context: string): Candidate | null {
  const parent = node.parentElement
  const link = parent?.closest('a, [role="link"]')
  if (!(link instanceof HTMLElement)) return null
  const href = link.getAttribute('href') ?? ''
  const cashtag = cashtagFromHref(href)
  const hash = hashtagFromHref(href)
  const raw = cashtag ? cashtag.slice(1) : hash
  if (!raw) return null
  const marked = cashtag ?? `#${raw}`
  const found = findCandidates(marked, createDetectIndex(session.settings), context).find((item) => item.kind === 'ticker')
  if (!found) return null
  const at = node.data.toLowerCase().indexOf(raw.toLowerCase())
  if (at < 0) return null
  return { ...found, start: at, end: at + raw.length, text: node.data.slice(at, at + raw.length) }
}

const pinStyle: Partial<CSSStyleDeclaration> = {
  position: 'fixed',
  width: '18px',
  height: '18px',
  margin: '0',
  padding: '0',
  border: '1px solid rgba(255, 255, 255, 0.75)',
  borderRadius: '999px',
  background: '#111',
  boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.6)',
  color: '#fff',
  cursor: 'pointer',
  pointerEvents: 'auto',
  zIndex: '2147483646',
}

function collect(root: Node, session: ScanSession): Text[] {
  if (root instanceof HTMLElement && (shouldSkipElement(root) || root.dataset.eyedLayer !== undefined)) return []
  const doc = root.ownerDocument ?? document
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const text = node as Text
      if (!text.data || text.data.trim().length < 2) return NodeFilter.FILTER_REJECT
      if (session.processed.get(text) === session.generation) return NodeFilter.FILTER_REJECT
      if (shouldSkipText(text)) return NodeFilter.FILTER_REJECT
      if (text.parentElement?.closest('[data-eyed-layer]')) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })
  const nodes: Text[] = []
  let current = walker.nextNode()
  while (current) {
    nodes.push(current as Text)
    current = walker.nextNode()
  }
  return nodes
}
