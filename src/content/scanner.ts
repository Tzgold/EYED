import { brand } from '../brand'
import { getAdapter } from '../destinations/registry'
import { routeToken } from '../destinations/router'
import { createDetectIndex } from '../detection/ticker'
import { resolveCandidate } from '../token/resolve'
import type { Candidate, Settings } from '../shared/types'
import { defineEyedElements } from './elements'
import { absorbLeadingMark, matchesInText } from './reading'
import { shouldSkipElement, shouldSkipText } from './skip'

export interface ScanSession {
  settings: Settings
  cap: number
  generation: number
  processed: WeakMap<Text, number>
}

export function createSession(settings: Settings, cap = 300): ScanSession {
  return { settings, cap, generation: 1, processed: new WeakMap() }
}

export function invalidateSession(session: ScanSession): void {
  session.generation += 1
}

export function unwrapAll(root: ParentNode = document): void {
  const nodes = [...root.querySelectorAll(brand.element)]
  for (const node of nodes) {
    const text = node.ownerDocument.createTextNode(node.textContent ?? '')
    node.replaceWith(text)
  }
}

export function scanRoot(root: Node, session: ScanSession): number {
  if (!session.settings.enabled) return 0
  if (
    !session.settings.detectDollarTickers &&
    !session.settings.detectBareTickers &&
    !session.settings.detectAddresses
  ) {
    return 0
  }
  if (!defineEyedElements()) return 0
  const doc = root.ownerDocument ?? document
  const existing = doc.querySelectorAll(brand.element).length
  const nodes = root instanceof Text ? [root] : collectTextNodes(root, session)
  let created = 0
  for (const node of nodes) {
    if (existing + created >= session.cap) break
    try {
      created += annotateTextNode(node, session, session.cap - existing - created)
    } catch {
      // A single node must never take the page down with it.
    }
  }
  return created
}

function collectTextNodes(root: Node, session: ScanSession): Text[] {
  if (root instanceof Element && shouldSkipElement(root)) return []
  const doc = root.ownerDocument ?? document
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const text = node as Text
      if (!text.data || text.data.trim().length < 2) return NodeFilter.FILTER_REJECT
      if (session.processed.get(text) === session.generation) return NodeFilter.FILTER_REJECT
      if (shouldSkipText(text)) return NodeFilter.FILTER_REJECT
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

function annotateTextNode(node: Text, session: ScanSession, budget: number): number {
  if (budget <= 0 || session.processed.get(node) === session.generation) return 0
  if (shouldSkipText(node) || !node.parentNode) return 0
  absorbLeadingMark(node)
  const context = localContext(node)
  const matches = matchesInText(node.data, '', createDetectIndex(session.settings), context)
  if (matches.length === 0) {
    session.processed.set(node, session.generation)
    return 0
  }
  const doc = node.ownerDocument
  const fragment = doc.createDocumentFragment()
  let cursor = 0
  let count = 0
  let stoppedEarly = false
  for (const match of matches) {
    if (count >= budget) {
      stoppedEarly = true
      break
    }
    if (match.start > cursor) {
      fragment.append(remember(doc.createTextNode(node.data.slice(cursor, match.start)), session))
    }
    const element = doc.createElement(brand.element)
    element.textContent = match.slice
    element.setAttribute('data-kind', match.candidate.kind)
    element.setAttribute('data-visibility', session.settings.iconVisibility)
    element.setAttribute('data-size', session.settings.iconSize)
    element.setAttribute('data-label', labelFor(match.candidate, session.settings))
    element.style.setProperty('display', 'inline', 'important')
    fragment.append(element)
    cursor = match.end
    count += 1
  }
  if (cursor < node.data.length) {
    const rest = doc.createTextNode(node.data.slice(cursor))
    fragment.append(stoppedEarly ? rest : remember(rest, session))
  }
  node.replaceWith(fragment)
  return count
}

function remember(node: Text, session: ScanSession): Text {
  session.processed.set(node, session.generation)
  return node
}

function localContext(node: Text): string {
  const text = node.parentElement?.textContent ?? node.data
  if (text.length <= 700) return text
  const at = text.indexOf(node.data)
  if (at < 0) return node.data
  return text.slice(Math.max(0, at - 200), Math.min(text.length, at + node.data.length + 200))
}

function labelFor(candidate: Candidate, settings: Settings): string {
  const resolution = resolveCandidate(candidate, settings.customTickers)
  if (resolution.status === 'unique' && resolution.token && !settings.quickMenu) {
    const route = routeToken(resolution.token, settings)
    const name = getAdapter(route.destinationId).label
    return route.mode === 'exact'
      ? `Open ${resolution.token.name} on ${name}`
      : `Search ${resolution.token.symbol} on ${name}`
  }
  const noun = candidate.kind === 'address' ? 'this contract' : candidate.symbol
  return `Choose ${noun}`
}
