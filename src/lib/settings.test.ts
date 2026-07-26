import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_CATEGORIES } from '../types'
import {
  SETTINGS_KEY,
  defaultSettings,
  loadSettings,
  parseSettings,
  saveSettings,
} from './settings'

describe('defaultSettings', () => {
  it('uses EUR and the built-in categories, including Ahorro', () => {
    const settings = defaultSettings()
    expect(settings.currency).toBe('EUR')
    expect(settings.categories).toEqual(DEFAULT_CATEGORIES)
    expect(settings.categories).toContain('Ahorro')
  })

  it('returns a fresh copy each time', () => {
    defaultSettings().categories.push('Mutado')
    expect(defaultSettings().categories).toEqual(DEFAULT_CATEGORIES)
  })
})

describe('parseSettings', () => {
  it('keeps a valid value', () => {
    expect(parseSettings({ currency: 'MXN', categories: ['Comida', 'Ahorro'] })).toEqual({
      currency: 'MXN',
      categories: ['Comida', 'Ahorro'],
    })
  })

  it('falls back field by field', () => {
    expect(parseSettings({ currency: 'XYZ', categories: ['Comida'] })).toEqual({
      currency: 'EUR',
      categories: ['Comida'],
    })
    expect(parseSettings({ currency: 'USD' }).categories).toEqual(DEFAULT_CATEGORIES)
  })

  it('drops non-string, empty and duplicated categories', () => {
    expect(parseSettings({ categories: ['Comida', 'comida ', ' ', 7, 'Ahorro'] }).categories).toEqual(
      ['Comida', 'Ahorro'],
    )
  })

  it('falls back entirely for non-objects', () => {
    expect(parseSettings(null)).toEqual(defaultSettings())
    expect(parseSettings(['EUR'])).toEqual(defaultSettings())
  })
})

describe('loadSettings / saveSettings', () => {
  beforeEach(() => localStorage.clear())

  it('returns the defaults when nothing is stored', () => {
    expect(loadSettings()).toEqual(defaultSettings())
  })

  it('round-trips through localStorage', () => {
    const settings = { currency: 'JPY', categories: ['Comida', 'Ahorro'] }
    expect(saveSettings(settings)).toBe(true)
    expect(localStorage.getItem(SETTINGS_KEY)).not.toBeNull()
    expect(loadSettings()).toEqual(settings)
  })

  it('ignores corrupted stored settings', () => {
    localStorage.setItem(SETTINGS_KEY, 'nope')
    expect(loadSettings()).toEqual(defaultSettings())
  })

  it('survives storage failures', () => {
    const throwing = {
      getItem: vi.fn(() => {
        throw new Error('SecurityError')
      }),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError')
      }),
    } as unknown as Storage

    expect(loadSettings(throwing)).toEqual(defaultSettings())
    expect(saveSettings(defaultSettings(), throwing)).toBe(false)
  })
})
