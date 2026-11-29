import { brand } from '../brand'

const skipTags = 'script,style,noscript,textarea,input,select,option,svg,canvas,iframe,code,pre,kbd,samp,button'

export function skipSelector(): string {
  return `${skipTags},${brand.element},${brand.menuElement},[contenteditable]:not([contenteditable="false"]),[hidden],[aria-hidden="true"]`
}

export function shouldSkipElement(element: Element | null): boolean {
  if (!element) return true
  return Boolean(element.closest(skipSelector()))
}

export function shouldSkipText(node: Text): boolean {
  return shouldSkipElement(node.parentElement)
}
