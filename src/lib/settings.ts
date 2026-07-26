import type { Settings } from '../types'
import { DEFAULT_CATEGORIES } from '../types'
import { DEFAULT_CURRENCY, isSupportedCurrency } from './currency'
import { addCategory, normalizeCategory } from './categories'

export const SETTINGS_KEY = 'mis-gastos:settings:v1'

export function defaultSettings(): Settings {
  return { currency: DEFAULT_CURRENCY, categories: [...DEFAULT_CATEGORIES] }
}

/** Falls back to the defaults field by field so a partial or corrupt value still works. */
export function parseSettings(value: unknown): Settings {
  const fallback = defaultSettings()
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return fallback

  const { currency, categories } = value as Record<string, unknown>
  const parsedCategories = Array.isArray(categories)
    ? categories.reduce<string[]>((kept, item) => {
        if (typeof item !== 'string' || normalizeCategory(item) === '') return kept
        const result = addCategory(kept, item)
        return result.ok ? result.categories : kept
      }, [])
    : []

  return {
    currency: isSupportedCurrency(currency) ? currency : fallback.currency,
    categories: parsedCategories.length > 0 ? parsedCategories : fallback.categories,
  }
}

export function loadSettings(storage: Storage = localStorage): Settings {
  try {
    const raw = storage.getItem(SETTINGS_KEY)
    return raw === null ? defaultSettings() : parseSettings(JSON.parse(raw))
  } catch {
    return defaultSettings()
  }
}

export function saveSettings(settings: Settings, storage: Storage = localStorage): boolean {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}
