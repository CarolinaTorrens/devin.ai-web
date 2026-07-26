import { useCallback, useEffect, useState } from 'react'
import type { Category, Settings } from '../types'
import { loadSettings, saveSettings } from '../lib/settings'

export interface UseSettings {
  settings: Settings
  setCurrency: (currency: string) => void
  setCategories: (categories: readonly Category[]) => void
}

export function useSettings(): UseSettings {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const setCurrency = useCallback((currency: string) => {
    setSettings((current) => ({ ...current, currency }))
  }, [])

  const setCategories = useCallback((categories: readonly Category[]) => {
    setSettings((current) => ({ ...current, categories: [...categories] }))
  }, [])

  return { settings, setCurrency, setCategories }
}
