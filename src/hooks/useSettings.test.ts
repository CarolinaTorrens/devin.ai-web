import { act } from 'react'
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { defaultSettings, loadSettings, saveSettings } from '../lib/settings'
import { useSettings } from './useSettings'

describe('useSettings', () => {
  beforeEach(() => localStorage.clear())

  it('starts from the defaults', () => {
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual(defaultSettings())
  })

  it('hydrates from localStorage', () => {
    saveSettings({ currency: 'USD', categories: ['Comida'] })
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual({ currency: 'USD', categories: ['Comida'] })
  })

  it('persists a currency change without touching the categories', () => {
    const { result } = renderHook(() => useSettings())
    act(() => {
      result.current.setCurrency('GBP')
    })

    expect(result.current.settings.currency).toBe('GBP')
    expect(result.current.settings.categories).toEqual(defaultSettings().categories)
    expect(loadSettings().currency).toBe('GBP')
  })

  it('persists a category change without touching the currency', () => {
    const { result } = renderHook(() => useSettings())
    act(() => {
      result.current.setCategories(['Comida', 'Ahorro'])
    })

    expect(result.current.settings.categories).toEqual(['Comida', 'Ahorro'])
    expect(result.current.settings.currency).toBe('EUR')
    expect(loadSettings().categories).toEqual(['Comida', 'Ahorro'])
  })
})
