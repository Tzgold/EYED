import { applyTemplate } from './template'
import type { DestinationAdapter } from './types'

export const custom: DestinationAdapter = {
  id: 'custom',
  label: 'Your terminal',
  blurb: 'A coin link you paste from the site you trade. The contract you click replaces the one in that link.',
  build(token, settings) {
    const url = applyTemplate(settings.customDestinationTemplate, token)
    return url ? { url, mode: 'exact' } : null
  },
  search() {
    return null
  },
}
