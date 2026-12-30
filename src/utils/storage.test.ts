import { beforeEach, describe, expect, it } from 'vitest'
import { loadCompletedDays, saveCompletedDays } from './storage'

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
})
