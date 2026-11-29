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
  colors: {
    bg: '#101113',
    text: '#ECEAE6',
    muted: '#9A978F',
    accent: '#D6F25C',
    accentInk: '#17180C',
  },
} as const

export const eyePath =
  'M1.15 8.05C2.75 5.25 5.15 3.8 8 3.8s5.25 1.45 6.85 4.25C13.25 10.85 10.85 12.3 8 12.3S2.75 10.85 1.15 8.05z'

export function feedbackHref(): string {
  const subject = encodeURIComponent(`${brand.name} feedback`)
  const body = encodeURIComponent(`\n\n—\n${brand.name} ${brand.version}`)
  return `mailto:?subject=${subject}&body=${body}`
}
