import { findCandidates } from '../detection/ticker'
import type { DetectIndex } from '../detection/ticker'
import type { Candidate } from '../shared/types'

const INVISIBLE = /[\u00AD\u200B\u200C\u200D\u200E\u200F\u2060\u2066-\u2069\uFEFF\u202A-\u202E]/
const INLINE = new Set(['SPAN', 'A', 'B', 'STRONG', 'EM', 'I', 'FONT', 'U', 'S', 'MARK', 'SUB', 'SUP'])

export const EYE_SIZE = 18

export function normalizeForDetect(text: string): { text: string; map: number[] } {
  let out = ''
  const map: number[] = []
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index] ?? ''
    if (INVISIBLE.test(char)) continue
    map.push(index)
    out += char === '\uFF04' || char === '\uFE69' ? '$' : char
  }
  return { text: out, map }
}

export function mapSpan(map: number[], start: number, end: number): { start: number; end: number } | null {
  if (end <= start) return null
  const from = map[start]
  const to = map[end - 1]
  if (from === undefined || to === undefined) return null
  return { start: from, end: to + 1 }
}

/** A `$` or `#` that X put in the previous inline node, with the symbol alone in this one. */
export function leadingMark(previous: string, current: string): '' | '$' | '#' {
  const prev = normalizeForDetect(previous).text.trimEnd()
  const mark = prev.at(-1)
  if (mark !== '$' && mark !== '#') return ''
  const next = normalizeForDetect(current).text.trim()
  if (!/^[A-Za-z][A-Za-z0-9]{1,14}[.,!?;:'")\]]*$/.test(next)) return ''
  return mark
}

export function eyeCorner(rect: { top: number; right: number }, size = EYE_SIZE): { left: number; top: number } {
  return {
    left: Math.round(rect.right - size * 0.3),
    top: Math.round(rect.top - size * 0.65),
  }
}

export interface PlacedMatch {
  start: number
  end: number
  slice: string
  query: string
  candidate: Candidate
}

export function matchesInText(data: string, previous: string, index: DetectIndex, context: string): PlacedMatch[] {
  const lead = leadingMark(previous, data)
  const normalized = normalizeForDetect(data)
  const found = findCandidates(lead + normalized.text, index, context)
  const placed: PlacedMatch[] = []
  for (const match of found) {
    const localEnd = match.end - lead.length
    if (localEnd <= 0) continue
    const mapped = mapSpan(normalized.map, Math.max(0, match.start - lead.length), localEnd)
    if (!mapped) continue
    const slice = data.slice(mapped.start, mapped.end)
    if (!slice.trim()) continue
    placed.push({ start: mapped.start, end: mapped.end, slice, query: match.text, candidate: match })
  }
  return placed
}

export function previousInlineText(node: Text): Text | null {
  let from: Node = node
  for (let depth = 0; depth < 4; depth += 1) {
    let sibling = from.previousSibling
    while (sibling) {
      const text = lastText(sibling)
      if (text) return text
      sibling = sibling.previousSibling
    }
    const parent = from.parentElement
    if (!parent || !INLINE.has(parent.tagName)) return null
    from = parent
  }
  return null
}

function lastText(node: Node): Text | null {
  if (node.nodeType === Node.TEXT_NODE) return (node as Text).data.length ? (node as Text) : null
  for (let child = node.lastChild; child; child = child.previousSibling) {
    const text = lastText(child)
    if (text) return text
  }
  return null
}

/** Pull a split `$` / `#` onto this text node so the inline wrapper can hold the whole ticker. */
export function absorbLeadingMark(node: Text): void {
  const previous = previousInlineText(node)
  if (!previous) return
  const mark = leadingMark(previous.data, node.data)
  if (!mark) return
  const normalized = normalizeForDetect(previous.data)
  const at = normalized.map[normalized.text.trimEnd().length - 1]
  if (at === undefined) return
  previous.data = previous.data.slice(0, at) + previous.data.slice(at + 1)
  node.data = mark + node.data
}
