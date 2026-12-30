import { describe, expect, it } from 'vitest'
import { buildDayHash, parseDayFromHash } from './routing'

describe('routing utils', () => {
  it('parses valid day hashes', () => {
    expect(parseDayFromHash('#/dia/1')).toBe(1)
    expect(parseDayFromHash('#/dia/149')).toBe(149)
    expect(parseDayFromHash('#/dia/25/')).toBe(25)
  })

  it('returns null for invalid or empty hashes', () => {
    expect(parseDayFromHash('')).toBeNull()
    expect(parseDayFromHash('#/')).toBeNull()
    expect(parseDayFromHash('#/dia/0')).toBeNull()
    expect(parseDayFromHash('#/dia/abc')).toBeNull()
  })

  it('builds canonical day hashes', () => {
    expect(buildDayHash(1)).toBe('#/dia/1')
    expect(buildDayHash(42)).toBe('#/dia/42')
  })
})
