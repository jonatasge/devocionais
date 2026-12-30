import { beforeEach, describe, expect, it } from 'vitest'
import {
  loadCompletedDays,
  loadMenuOpenPreference,
  loadViewModePreference,
  saveCompletedDays,
  saveMenuOpenPreference,
  saveViewModePreference,
} from './storage'

describe('storage utils', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('returns an empty set when storage is empty or invalid', () => {
    expect([...loadCompletedDays()]).toEqual([])

    window.localStorage.setItem('devocionais:completed', 'not-json')
    expect([...loadCompletedDays()]).toEqual([])

    window.localStorage.setItem('devocionais:completed', '{"a":1}')
    expect([...loadCompletedDays()]).toEqual([])
  })

  it('saves and loads completed days sorted and deduplicated', () => {
    saveCompletedDays(new Set([14, 1, 7]))
    expect([...loadCompletedDays()]).toEqual([1, 7, 14])
  })

  it('saves and loads menuOpen and viewMode preferences with fallbacks', () => {
    expect(loadMenuOpenPreference(true)).toBe(true)
    expect(loadMenuOpenPreference(false)).toBe(false)
    saveMenuOpenPreference(false)
    expect(loadMenuOpenPreference(true)).toBe(false)

    expect(loadViewModePreference('weeks')).toBe('weeks')
    window.localStorage.setItem('devocionais:viewMode', 'invalid')
    expect(loadViewModePreference('weeks')).toBe('weeks')
    saveViewModePreference('list')
    expect(loadViewModePreference('weeks')).toBe('list')
  })
})
