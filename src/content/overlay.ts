import { eyeMarkup } from './styles'
import { cashtagFromHref, hashtagFromHref, isProfileHref } from './hit'
import { createDetectIndex, findCandidates } from '../detection/ticker'
import { shouldSkipElement, shouldSkipText } from './skip'
import { EYE_SIZE, eyeCorner, matchesInText, normalizeForDetect, previousInlineText } from './reading'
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
  const scrollers = new Set<EventTarget>()
  let generation = 0
  let follow = 0
  let burst = 0
  let stopped = false

  const place = () => {
    for (let index = pins.length - 1; index >= 0; index -= 1) {
      const pin = pins[index]
      if (!pin || !intact(pin)) {
        pin?.button.remove()
        pins.splice(index, 1)
        continue
      }
      const rect = shownRect(pin)
      if (!rect) {
        pin.button.hidden = true
        continue
      }
      const corner = eyeCorner(rect)
      pin.button.hidden = false
      pin.button.style.left = `${corner.left}px`
      pin.button.style.top = `${corner.top}px`
    }
  }

  const pump = () => {
    if (stopped || follow) return
    const view = doc.defaultView
    if (!view) {
      place()
      return
    }
    follow = view.requestAnimationFrame(() => {
      follow = 0
      if (stopped) return
      place()
      if (burst > 0 && pins.length) {
        burst -= 1
        pump()
      }
    })
  }

  const kick = () => {
    burst = 24
    pump()
  }

  const onScroll = () => kick()
  doc.addEventListener('scroll', onScroll, true)
  doc.defaultView?.addEventListener('scroll', onScroll, true)
  doc.defaultView?.addEventListener('resize', onScroll)
  doc.defaultView?.visualViewport?.addEventListener('scroll', onScroll)
  doc.defaultView?.visualViewport?.addEventListener('resize', onScroll)
  doc.addEventListener('wheel', onScroll, { capture: true, passive: true })
  doc.addEventListener('touchmove', onScroll, { capture: true, passive: true })
  const onVisible = () => {
    if (doc.visibilityState === 'visible') kick()
  }
  doc.addEventListener('visibilitychange', onVisible)

  const io =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(() => kick(), { threshold: [0, 0.01, 1] })
      : null
  const observed = new Set<Element>()

  function watch(element: HTMLElement) {
    if (io && !observed.has(element)) {
      observed.add(element)
      io.observe(element)
    }
    let current: HTMLElement | null = element
    const view = element.ownerDocument.defaultView
    for (let depth = 0; current && view && depth < 8; depth += 1) {
      if (!scrollers.has(current)) {
        const style = view.getComputedStyle(current)
        if (/(auto|scroll|overlay)/.test(style.overflowY) || /(auto|scroll|overlay)/.test(style.overflowX)) {
          scrollers.add(current)
          current.addEventListener('scroll', onScroll, { passive: true })
        }
      }
      current = current.parentElement
    }
  }

  function drop(node?: Node) {
    for (let index = pins.length - 1; index >= 0; index -= 1) {
      const pin = pins[index]
      if (node && pin.node !== node && !pin.node.contains(node) && !(node instanceof Element && node.contains(pin.node))) continue
      pin.button.remove()
      pins.splice(index, 1)
    }
  }

  function addPin(node: Node, range: Range, slice: string, query: string, anchor: HTMLElement, context: string) {
    const button = doc.createElement('button')
    button.type = 'button'
    button.dataset.eyedPin = ''
    button.innerHTML = eyeMarkup()
    button.title = 'Open ticker'
    button.setAttribute('aria-label', 'Open ticker')
    button.hidden = true
    Object.assign(button.style, pinStyle)
    button.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      if (!intact({ node, range, button, slice, query })) {
        button.remove()
        return
      }
      onOpen(anchor, query, context)
    })
    layer.append(button)
    pins.push({ node, range, button, slice, query })
    watch(anchor)
    kick()
  }

  function pinLink(link: HTMLElement, session: ScanSession): boolean {
    const href = link.getAttribute('href') ?? ''
    if (isProfileHref(href)) return false
    const cashtag = cashtagFromHref(href)
    const hash = hashtagFromHref(href)
    const marked = cashtag ?? (hash ? `#${hash}` : '')
    if (!marked) return false
    const visible = normalizeForDetect(link.textContent ?? '').text.replace(/\s+/g, '')
    const bare = marked.slice(1)
    if (visible.toLowerCase() !== marked.toLowerCase() && visible.toLowerCase() !== bare.toLowerCase()) return false
    const context = tweetContext(link)
    const found = findCandidates(marked, createDetectIndex(session.settings), context).find((item) => item.kind === 'ticker')
    if (!found) return false
    const range = doc.createRange()
    range.selectNodeContents(link)
    addPin(link, range, link.textContent ?? marked, found.text, link, context)
    const walker = doc.createTreeWalker(link, NodeFilter.SHOW_TEXT)
    let current = walker.nextNode()
    while (current) {
      session.processed.set(current as Text, session.generation)
      current = walker.nextNode()
    }
    return true
  }

  function pinNode(node: Text, session: ScanSession) {
    if (session.processed.get(node) === session.generation) return
    if (shouldSkipText(node) || node.data.length > 50_000) {
      session.processed.set(node, session.generation)
      return
    }
    const parent = node.parentElement
    if (!parent || skipChrome(parent)) return
    const link = parent.closest('a, [role="link"]')
    if (link instanceof HTMLElement && pinLink(link, session)) return
    drop(node)
    const context = tweetContext(parent)
    const matches = matchesInText(
      node.data,
      previousInlineText(node)?.data ?? '',
      createDetectIndex(session.settings),
      context,
    )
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
      addPin(node, range, match.slice, match.query, parent, context)
    }
    session.processed.set(node, session.generation)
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
    if (pins.length) kick()
  }

  return {
    scan,
    clear() {
      drop()
      generation = 0
    },
    stop() {
      stopped = true
      doc.removeEventListener('scroll', onScroll, true)
      doc.defaultView?.removeEventListener('scroll', onScroll, true)
      doc.defaultView?.removeEventListener('resize', onScroll)
      doc.defaultView?.visualViewport?.removeEventListener('scroll', onScroll)
      doc.defaultView?.visualViewport?.removeEventListener('resize', onScroll)
      doc.removeEventListener('wheel', onScroll, true)
      doc.removeEventListener('touchmove', onScroll, true)
      doc.removeEventListener('visibilitychange', onVisible)
      for (const scroller of scrollers) scroller.removeEventListener('scroll', onScroll)
      if (follow) doc.defaultView?.cancelAnimationFrame(follow)
      io?.disconnect()
      layer.remove()
      drop()
    },
  }
}

interface Pin {
  node: Node
  range: Range
  button: HTMLButtonElement
  slice: string
  query: string
}

function intact(pin: Pin): boolean {
  if (!pin.node.isConnected) return false
  try {
    return normalizeForDetect(pin.range.toString()).text === normalizeForDetect(pin.slice).text
  } catch {
    return false
  }
}

function shownRect(pin: Pin): DOMRect | null {
  const parent = pin.node instanceof HTMLElement ? pin.node : pin.node.parentElement
  if (!parent) return null
  if (coveredByDialog(parent)) return null
  if (!cssVisible(parent)) return null
  let rects: DOMRectList
  try {
    rects = pin.range.getClientRects()
  } catch {
    return null
  }
  const view = parent.ownerDocument.defaultView
  if (!view) return null
  for (const rect of rects) {
    if (rect.width < 1 || rect.height < 1) continue
    if (rect.bottom < 0 || rect.top > view.innerHeight || rect.right < 0 || rect.left > view.innerWidth) continue
    if (!overlaps(parent, rect)) continue
    if (!hitsText(parent, rect, view)) continue
    return rect
  }
  return null
}

function coveredByDialog(parent: HTMLElement): boolean {
  const dialogs = parent.ownerDocument.querySelectorAll('[role="dialog"], [aria-modal="true"], [data-testid="sheetDialog"]')
  let inside = false
  let outside = false
  for (const dialog of dialogs) {
    if (!(dialog instanceof HTMLElement) || !cssVisible(dialog)) continue
    if (dialog.contains(parent)) inside = true
    else outside = true
  }
  return outside && !inside
}

function cssVisible(element: HTMLElement): boolean {
  const probe = element as HTMLElement & { checkVisibility?: (options?: object) => boolean }
  if (typeof probe.checkVisibility === 'function') {
    try {
      return probe.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })
    } catch {
      // Older Chrome builds reject the options object.
    }
  }
  const style = element.ownerDocument.defaultView?.getComputedStyle(element)
  return !style || (style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0')
}

function overlaps(parent: HTMLElement, rect: DOMRect): boolean {
  const boxes = parent.getClientRects()
  if (!boxes.length) return true
  for (const box of boxes) {
    if (rect.left < box.right + 1 && rect.right > box.left - 1 && rect.top < box.bottom + 1 && rect.bottom > box.top - 1) {
      return true
    }
  }
  return false
}

function hitsText(parent: HTMLElement, rect: DOMRect, view: Window): boolean {
  const x = Math.min(Math.max(rect.left + Math.min(6, rect.width / 2), 0), Math.max(view.innerWidth - 1, 0))
  const y = Math.min(Math.max(rect.top + rect.height / 2, 0), Math.max(view.innerHeight - 1, 0))
  const hit = parent.ownerDocument.elementFromPoint(x, y)
  if (!hit) return false
  if (hit.closest('[data-eyed-layer], [data-eyed-pin]')) return true
  return parent.contains(hit) || hit.contains(parent)
}

function skipChrome(element: HTMLElement): boolean {
  if (
    element.closest(
      '[data-testid="User-Name"], [data-testid="UserAvatar"], [data-testid="TopNavBar"], [data-testid="AppTabBar"], header, [role="banner"]',
    )
  ) {
    return true
  }
  const link = element.closest('a, [role="link"]')
  return link instanceof HTMLElement && isProfileHref(link.getAttribute('href') ?? '')
}

function tweetContext(element: HTMLElement): string {
  const tweet = element.closest('article')?.querySelector('[data-testid="tweetText"]')
  const text = tweet?.textContent || element.parentElement?.textContent || element.textContent || ''
  return text.length <= 700 ? text : text.slice(0, 700)
}

const pinStyle: Partial<CSSStyleDeclaration> = {
  position: 'fixed',
  width: `${EYE_SIZE}px`,
  height: `${EYE_SIZE}px`,
  margin: '0',
  padding: '0',
  border: '0',
  borderRadius: '5px',
  background: 'transparent',
  boxShadow: '0 1px 4px rgba(20, 28, 22, 0.28)',
  overflow: 'hidden',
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
