const COMPLETED_STORAGE_KEY = 'devocionais:completed'

export function loadCompletedDays(): Set<number> {
  if (typeof window === 'undefined') return new Set()

  try {
    const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY)
    if (!raw) return new Set()

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()

    return new Set(
      parsed.filter(
        (value): value is number =>
          typeof value === 'number' && Number.isInteger(value) && value >= 1,
      ),
    )
  } catch {
    return new Set()
  }
}

export function saveCompletedDays(days: Set<number>): void {
  if (typeof window === 'undefined') return

  try {
    const sorted = [...days].sort((a, b) => a - b)
    window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(sorted))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
