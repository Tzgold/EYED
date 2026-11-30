import { brand } from './brand'
import { terminalExcludeMatches } from './content/sites'
import { LICENSE_API_ORIGIN } from './license/config'

export function createManifest() {
  const icon = (size: number) => `icons/eyed-${size}.png`
  return {
    manifest_version: 3,
    name: brand.name,
    version: brand.version,
    description: brand.description,
    action: {
      default_title: `${brand.name} — ${brand.tagline}`,
      default_popup: 'popup.html',
      default_icon: { 16: icon(16), 32: icon(32) },
    },
    icons: { 16: icon(16), 32: icon(32), 48: icon(48), 128: icon(128) },
    background: { service_worker: 'background.js', type: 'module' },
    options_page: 'settings.html',
    permissions: ['storage', 'alarms'],
    host_permissions: ['https://api.dexscreener.com/*', `${LICENSE_API_ORIGIN}/*`],
    commands: {
      'toggle-enabled': {
        suggested_key: { default: 'Alt+Shift+Y', mac: 'Alt+Shift+Y' },
        description: `Toggle ${brand.name}`,
      },
    },
    content_scripts: [
      {
        matches: ['http://*/*', 'https://*/*'],
        exclude_matches: terminalExcludeMatches(),
        js: ['content.js'],
        run_at: 'document_idle',
      },
    ],
    web_accessible_resources: [
      {
        resources: ['brand/eyed-icon-lime.png'],
        matches: ['http://*/*', 'https://*/*'],
      },
    ],
  }
}
