import { brand } from '../brand'
import { isAllowedDestination } from '../destinations/allowlist'
import { equityVenue } from '../detection/filters'
import { chosenChart, destinationFor, firstOpenable, isTerminal, marketBySymbol, stockChart } from '../destinations/router'
import { createDetectIndex, findCandidates } from '../detection/ticker'
import { canUseCustomElements, setActivateHandler } from './elements'
import { hitFromClick, hitFromPoint } from './hit'
import { MenuController } from './menu'
import { buildElsewhereModel, buildMenuModel } from './menu-model'
import { createOverlay, prefersOverlay, type Overlay } from './overlay'
import { isTradingTerminal } from './sites'
import { createSession, invalidateSession, scanRoot, unwrapAll, type ScanSession } from './scanner'
import { resolveCandidate } from '../token/resolve'
import { toRecent } from '../shared/storage'
import type { Candidate, NormalizedToken, RecentToken, Resolution, Settings } from '../shared/types'

export interface LookupResult {
  ok: boolean
  tokens: NormalizedToken[]
}

export interface Runtime {
  getSettings(): Promise<Settings>
  subscribe(listener: (settings: Settings) => void): () => void
  openUrl(url: string, newTab: boolean): void
  lookup(query: string): Promise<LookupResult>
  recordRecent(token: RecentToken): void
  /** When omitted, the page stays active. Tests use that path. The extension build always supplies it. */
  license?(): Promise<boolean>
  subscribeLicense?(listener: (allowed: boolean) => void): () => void
}

interface PageController {
  stop(): void
}

let active: PageController | null = null

export async function startPage(runtime: Runtime): Promise<PageController> {
  active?.stop()
  if (runtime.license && !(await runtime.license())) return holdUntilLicensed(runtime)
  const settings = await runtime.getSettings()
  if (isTradingTerminal(document.location?.hostname ?? '', settings.customDestinationTemplate)) {
    return { stop() {} }
  }
  const session = createSession(settings)
  const menu = new MenuController({
    open(url, token) {
      runtime.openUrl(url, session.settings.openInNewTab)
      if (token) runtime.recordRecent(toRecent(token))
    },
    async copy(text) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        return false
      }
    },
    template: () => session.settings.customDestinationTemplate,
    unavailable(token) {
      if (menuAnchor) askElsewhere(menuAnchor, token)
    },
  })
  let stopped = false
  let menuAnchor: HTMLElement | null = null

  const publish = (token: NormalizedToken) => {
    const chart = chosenChart(token, session.settings)
    if (!chart || !isAllowedDestination(chart.url, session.settings.customDestinationTemplate)) return false
    runtime.openUrl(chart.url, session.settings.openInNewTab)
    runtime.recordRecent(toRecent(token))
    menu.close()
    return true
  }

  const openCandidate = (anchor: HTMLElement, candidate: Candidate) => {
    menuAnchor = anchor
    const resolution = resolveCandidate(candidate, session.settings.customTickers)
    if (session.settings.quickMenu) {
      void presentMenu(anchor, resolution, session, runtime, menu)
      return
    }
    const chosen = destinationFor(
      resolution.token ?? {
        symbol: candidate.symbol,
        name: candidate.symbol,
        chain: candidate.chainHint ?? 'generic',
        confidence: 'unresolved',
        source: 'unresolved',
      },
      session.settings,
    )
    if (resolution.status === 'unique' && resolution.token && publish(resolution.token)) return
    if (isTerminal(chosen)) {
      if (equityVenue(candidate.symbol) && openMarket(chosen, candidate.symbol)) return
      if (resolution.status === 'unique' && resolution.token) {
        if (!openMarket(chosen, resolution.token.symbol)) askElsewhere(anchor, resolution.token)
        return
      }
      void openFromLookup(anchor, resolution, candidate.chainHint, chosen)
      return
    }
    if (resolution.status === 'unique' && resolution.token) {
      askElsewhere(anchor, resolution.token)
      return
    }
    if (equityVenue(candidate.symbol)) {
      const chart = stockChart(candidate.symbol)
      if (chart && isAllowedDestination(chart.url, session.settings.customDestinationTemplate)) {
        runtime.openUrl(chart.url, session.settings.openInNewTab)
        if (resolution.token) runtime.recordRecent(toRecent(resolution.token))
        menu.close()
      }
      return
    }
    if (resolution.status === 'ambiguous' && !resolution.needsLookup) {
      void presentMenu(anchor, resolution, session, runtime, menu)
      return
    }
    void openFromLookup(anchor, resolution, candidate.chainHint, chosen)
  }

  const askElsewhere = (anchor: HTMLElement, token: NormalizedToken) => {
    menuAnchor = anchor
    menu.show(anchor, buildElsewhereModel(token, session.settings), session.settings)
  }

  const openMarket = (id: Parameters<typeof marketBySymbol>[0], symbol: string): boolean => {
    const market = marketBySymbol(id, symbol, session.settings)
    if (!market || !isAllowedDestination(market.url, session.settings.customDestinationTemplate)) return false
    runtime.openUrl(market.url, session.settings.openInNewTab)
    menu.close()
    return true
  }

  const openFromLookup = async (
    anchor: HTMLElement,
    resolution: Resolution,
    chainHint: Candidate['chainHint'],
    chosen: Parameters<typeof marketBySymbol>[0],
  ) => {
    const result = await runtime.lookup(resolution.query)
    const catalogHit = resolution.matches.find((token) => token.source === 'catalog' || token.source === 'custom')
    const lookedUp = catalogHit
      ? result.tokens.filter((token) => sameListedAsset(token, catalogHit))
      : result.tokens
    if (lookedUp.length > 1) {
      void presentMenu(
        anchor,
        { ...resolution, status: 'ambiguous', matches: lookedUp, needsLookup: false },
        session,
        runtime,
        menu,
      )
      return
    }
    const picked = firstOpenable(lookedUp, session.settings, chainHint)
    if (picked && publish(picked)) return
    if (catalogHit) {
      askElsewhere(anchor, catalogHit)
      return
    }
    if (isTerminal(chosen) && openMarket(chosen, resolution.query)) return
    if (result.tokens.length > 1) {
      void presentMenu(
        anchor,
        { ...resolution, status: 'ambiguous', matches: result.tokens, needsLookup: false },
        session,
        runtime,
        menu,
      )
    }
  }

  const openText = (anchor: HTMLElement, text: string, context: string) => {
    if (!session.settings.enabled) return
    const candidate = findCandidates(text, createDetectIndex(session.settings), context)[0]
    if (!candidate) return
    openCandidate(anchor, candidate)
  }

  const activate = (element: HTMLElement) => {
    openText(element, element.textContent ?? '', contextAround(element))
  }

  const overlay: Overlay | null =
    prefersOverlay(document.location?.hostname ?? '') || !canUseCustomElements()
      ? createOverlay(document, openText)
      : null

  const paint = (node: Node) => {
    try {
      if (overlay) overlay.scan(node, session)
      else scanRoot(node, session)
    } catch {
      // One bad node cannot take the page down.
    }
  }

  const onClick = (event: MouseEvent) => {
    if (!session.settings.enabled || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = event.target
    if (target instanceof Element && target.closest(`${brand.element}, ${brand.menuElement}, [data-eyed-layer]`)) return
    const hit = hitFromClick(target) ?? hitFromPoint(document, event.clientX, event.clientY)
    if (!hit) return
    const candidate = findCandidates(hit.text, createDetectIndex(session.settings), hit.context)[0]
    if (!candidate) return
    event.preventDefault()
    event.stopPropagation()
    openCandidate(hit.anchor, candidate)
  }

  setActivateHandler(activate)
  document.addEventListener('click', onClick, true)
  const root = document.body ?? document.documentElement
  const stopWatch = session.settings.enabled ? watch(document.documentElement, paint, session) : () => undefined
  let disconnectWatch = stopWatch
  if (session.settings.enabled) paint(root)

  const unsubscribe = runtime.subscribe((next) => {
    session.settings = next
    menu.close()
    unwrapAll(document.body)
    overlay?.clear()
    invalidateSession(session)
    disconnectWatch()
    if (!next.enabled) return
    disconnectWatch = watch(document.documentElement, paint, session)
    paint(document.body)
  })

  let unsubLicense: () => void = () => undefined
  const controller: PageController = {
    stop() {
      if (stopped) return
      stopped = true
      disconnectWatch()
      document.removeEventListener('click', onClick, true)
      overlay?.stop()
      unsubscribe()
      unsubLicense()
      menu.close()
      unwrapAll(document.body)
      setActivateHandler(null)
      if (active === controller) active = null
    },
  }
  unsubLicense =
    runtime.subscribeLicense?.((allowed) => {
      if (allowed || stopped) return
      controller.stop()
      void startPage(runtime)
    }) ?? (() => undefined)
  active = controller
  return controller
}

function sameListedAsset(token: NormalizedToken, listed: NormalizedToken): boolean {
  if (!listed.address || !token.address) return false
  if (listed.chain !== token.chain) return false
  if (listed.address.startsWith('0x') || token.address.startsWith('0x')) {
    return listed.address.toLowerCase() === token.address.toLowerCase()
  }
  return listed.address === token.address
}

function holdUntilLicensed(runtime: Runtime): PageController {
  let stopped = false
  let unsub: () => void = () => undefined
  const controller: PageController = {
    stop() {
      if (stopped) return
      stopped = true
      unsub()
      if (active === controller) active = null
    },
  }
  unsub =
    runtime.subscribeLicense?.((allowed) => {
      if (!allowed || stopped) return
      controller.stop()
      void startPage(runtime)
    }) ?? (() => undefined)
  active = controller
  return controller
}

async function presentMenu(
  anchor: HTMLElement,
  resolution: Resolution,
  session: ScanSession,
  runtime: Runtime,
  menu: MenuController,
): Promise<void> {
  const lookup = resolution.needsLookup ? 'loading' : 'idle'
  const generation = menu.show(
    anchor,
    buildMenuModel({ resolution, settings: session.settings, lookup }),
    session.settings,
  )
  if (!resolution.needsLookup) return
  const result = await runtime.lookup(resolution.query)
  if (!menu.isCurrent(generation)) return
  menu.show(
    anchor,
    buildMenuModel({
      resolution,
      settings: session.settings,
      lookup: result.ok ? 'ready' : 'error',
      extras: result.tokens,
    }),
    session.settings,
  )
}

function watch(root: Node, paint: (node: Node) => void, session: ScanSession): () => void {
  let timer = 0
  const pending: Node[] = []
  const flush = () => {
    timer = 0
    const nodes = pending.splice(0)
    for (const node of nodes) {
      if (node instanceof Text) session.processed.delete(node)
      paint(node)
    }
  }
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (ownedByEyed(mutation.target)) continue
      if (mutation.type === 'characterData') pending.push(mutation.target)
      mutation.addedNodes.forEach((node) => {
        if (!ownedByEyed(node)) pending.push(node)
      })
    }
    if (!pending.length) return
    if (!timer) timer = window.setTimeout(flush, 120)
  })
  observer.observe(root, { subtree: true, childList: true, characterData: true })
  return () => {
    observer.disconnect()
    window.clearTimeout(timer)
  }
}

function ownedByEyed(node: Node): boolean {
  const element = node instanceof Element ? node : node.parentElement
  if (!element) return false
  return Boolean(element.closest(`${brand.element}, ${brand.menuElement}, [data-eyed-layer]`))
}

function contextAround(element: HTMLElement): string {
  const own = element.textContent ?? ''
  const parent = element.parentElement
  if (!parent) return own
  const text = parent.textContent ?? own
  const at = offsetInParent(element)
  if (at < 0) return own
  const start = Math.max(0, at - 36)
  const end = Math.min(text.length, at + own.length + 28)
  return text.slice(start, end)
}

function offsetInParent(element: HTMLElement): number {
  const parent = element.parentElement
  if (!parent) return -1
  let offset = 0
  for (const node of parent.childNodes) {
    if (node === element) return offset
    offset += node.textContent?.length ?? 0
  }
  return -1
}
