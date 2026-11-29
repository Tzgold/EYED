import type { Resolution } from '../shared/types'

export function decideClick(resolution: Resolution, quickMenu: boolean): 'open' | 'menu' {
  if (quickMenu) return 'menu'
  if (resolution.status !== 'unique' || !resolution.token) return 'menu'
  if (resolution.token.source === 'api') return 'menu'
  return 'open'
}
