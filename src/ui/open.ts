export function openDestination(url: string): void {
  if (typeof chrome !== 'undefined' && chrome.runtime?.id) {
    chrome.runtime.sendMessage({ type: 'OPEN_URL', url, newTab: true }, () => {
      void chrome.runtime.lastError
    })
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
