import { applyTemplate } from './template'
import type { DestinationAdapter } from './types'

export const custom: DestinationAdapter = {
  id: 'custom',
  label: 'Custom',
  blurb: 'Your https template. Values are URL-encoded.',
  build(token, settings) {
    const url = applyTemplate(settings.customDestinationTemplate, token)
    return url ? { url, mode: 'exact' } : null
  },
  search() {
    return null
  },
}
