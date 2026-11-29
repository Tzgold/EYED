const TICKER = /^\$([A-Za-z][A-Za-z0-9]{1,14})$/

export interface TextHit {
  text: string
  context: string
  anchor: HTMLElement
}

export function cashtagFromHref(href: string, base = 'https://x.com'): string | null {
  if (!href) return null
  try {
    const query = new URL(href, base).searchParams.get('q') ?? ''
    const match = query.match(TICKER)
    return match?.[1] ? `$${match[1]}` : null
  } catch {
    return null
  }
}

/** The ticker word sitting under a caret, including a `$` that lives in the previous node. */
export function tickerAround(data: string, offset: number, previousChar = ''): string | null {
  if (!data) return null
  let start = Math.min(Math.max(offset, 0), data.length)
  let end = start
  if (start > 0 && start === data.length) start -= 1
  if (start < data.length && start > 0 && !/[A-Za-z0-9$]/.test(data[start] ?? '')) start -= 1
  while (start > 0 && /[A-Za-z0-9$]/.test(data[start - 1] ?? '')) start -= 1
  while (end < data.length && /[A-Za-z0-9]/.test(data[end] ?? '')) end += 1
  let word = data.slice(start, end)
  if (word.startsWith('$')) word = `$${word.slice(1).replace(/\$/g, '')}`
  if (!word.startsWith('$') && previousChar === '$') word = `$${word}`
  if (!TICKER.test(word)) return null
  return word
}

export function hitFromClick(target: EventTarget | null): TextHit | null {
  const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null
  if (!element) return null
  const link = element.closest('a, [role="link"]')
  if (!(link instanceof HTMLElement)) return null
  const fromHref = cashtagFromHref(link.getAttribute('href') ?? '')
  const visible = (link.textContent ?? '').replace(/\s+/g, '')
  if (fromHref && (visible === fromHref || visible === fromHref.slice(1))) {
    return { text: fromHref, context: contextOf(link), anchor: link }
  }
  const exact = (link.textContent ?? '').replace(/\s+/g, ' ').trim()
  if (exact.length <= 32 && (TICKER.test(exact) || /^[A-Za-z][A-Za-z ]{2,24}$/.test(exact))) {
    return { text: exact, context: contextOf(link), anchor: link }
  }
  return null
}

export function hitFromPoint(doc: Document, x: number, y: number): TextHit | null {
  const range = doc.caretRangeFromPoint?.(x, y)
  const node = range?.startContainer
  if (!range || !node || node.nodeType !== Node.TEXT_NODE) return null
  const parent = node.parentElement
  if (!parent) return null
  const word = tickerAround(node.textContent ?? '', range.startOffset, previousChar(node))
  if (!word) return null
  return { text: word, context: contextOf(parent), anchor: parent }
}

function contextOf(element: HTMLElement): string {
  const text = element.parentElement?.textContent ?? element.textContent ?? ''
  return text.length <= 700 ? text : text.slice(0, 700)
}

function previousChar(node: Node): string {
  const prev = node.previousSibling
  const text = prev?.textContent ?? ''
  return text.slice(-1)
}
