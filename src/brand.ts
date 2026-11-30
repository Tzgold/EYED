/**
 * Working brand. Change the name, tagline, colors, and element names here.
 * The extension manifest is generated from this module. In-page CSS lives in
 * src/ui/theme.css and src/content/styles.ts — keep the accent in sync.
 */
export const brand = {
  name: 'EYED',
  tagline: 'See it. Trade it.',
  description: 'See a crypto ticker on any page and open it on your chart.',
  version: '0.1.0',
  element: 'eyed-token',
  menuElement: 'eyed-menu',
  settingsKey: 'eyed.settings',
  recentKey: 'eyed.recent',
  licenseKey: 'eyed.license',
  colors: {
    bg: '#F7F6F3',
    text: '#141614',
    muted: '#5D645E',
    accent: '#C6F24A',
    accentInk: '#17180C',
  },
} as const

export function brandLogoUrl(): string {
  const runtime = globalThis.chrome?.runtime
  if (runtime?.getURL) {
    try {
      return runtime.getURL('brand/eyed-icon-lime.png')
    } catch {
      // jsdom and the demo page have no extension runtime.
    }
  }
  return 'brand/eyed-icon-lime.png'
}

export function feedbackHref(): string {
  const subject = encodeURIComponent(`${brand.name} feedback`)
  const body = encodeURIComponent(`\n\n—\n${brand.name} ${brand.version}`)
  return `mailto:?subject=${subject}&body=${body}`
}
