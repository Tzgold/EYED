import { useEffect, useState } from 'react'
import { brand } from '../brand'
import type { LicenseNotice } from '../license/access'

export function useLicense(): { ready: boolean; allowed: boolean; notice: LicenseNotice } {
  const [state, setState] = useState<{ ready: boolean; allowed: boolean; notice: LicenseNotice }>({
    ready: false,
    allowed: false,
    notice: 'none',
  })

  useEffect(() => {
    if (!chrome.runtime?.id) {
      setState({ ready: true, allowed: false, notice: 'none' })
      return
    }
    let closed = false
    const pull = () => {
      chrome.runtime.sendMessage({ type: 'LICENSE_STATUS' }, (response: { allowed?: boolean; notice?: LicenseNotice } | undefined) => {
        if (closed || chrome.runtime.lastError) {
          if (!closed) setState({ ready: true, allowed: false, notice: 'none' })
          return
        }
        setState({
          ready: true,
          allowed: response?.allowed === true,
          notice: response?.notice === 'revoked' ? 'revoked' : 'none',
        })
      })
    }
    pull()
    const onChanged = (changes: { [key: string]: chrome.storage.StorageChange }, area: chrome.storage.AreaName) => {
      if (area === 'local' && changes[brand.licenseKey]) pull()
    }
    chrome.storage.onChanged.addListener(onChanged)
    return () => {
      closed = true
      chrome.storage.onChanged.removeListener(onChanged)
    }
  }, [])

  return state
}
