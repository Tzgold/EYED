import { useEffect, useState } from 'react'
import type { RecentToken, Settings } from '../shared/types'
import { sanitizeSettings } from '../shared/settings'
import { loadRecent, loadSettings, saveRecent, saveSettings, subscribeStore } from '../shared/storage'

export function useEyedState() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [recent, setRecent] = useState<RecentToken[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const [nextSettings, nextRecent] = await Promise.all([loadSettings(), loadRecent()])
      if (!alive) return
      setSettings(nextSettings)
      setRecent(nextRecent)
      setReady(true)
    }
    void load()
    const stop = subscribeStore(() => {
      void load()
    })
    return () => {
      alive = false
      stop()
    }
  }, [])

  async function update(next: Settings) {
    const clean = sanitizeSettings(next)
    setSettings(clean)
    await saveSettings(clean)
  }

  async function clearRecent() {
    setRecent([])
    await saveRecent([])
  }

  return { settings, recent, ready, update, clearRecent }
}
