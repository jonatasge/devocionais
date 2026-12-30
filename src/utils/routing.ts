export function parseDayFromHash(hash: string): number | null {
  const match = hash.match(/^#\/dia\/(\d+)\/?$/i)
  if (!match) return null

  const day = Number.parseInt(match[1], 10)
  return Number.isFinite(day) && day >= 1 ? day : null
}

export function buildDayHash(day: number): string {
  return `#/dia/${day}`
}
