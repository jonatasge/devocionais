import type {
  DayStatus,
  DevotionalDay,
  DevotionalFilter,
  DevotionalStats,
} from '../types/devotional'

export function getDayStatus(day: DevotionalDay): DayStatus {
  const hasHtml = Boolean(day.htmlPath)
  const hasAudio = Boolean(day.audioPath)

  if (hasHtml && hasAudio) return 'complete'
  if (hasHtml) return 'html-only'
  if (hasAudio) return 'audio-only'
  return 'missing'
}

export function hasAnyContent(day: DevotionalDay): boolean {
  return Boolean(day.htmlPath || day.audioPath)
}

export function buildDaysList(
  totalDays: number,
  entries: Array<Partial<DevotionalDay> & { day: number }>,
): DevotionalDay[] {
  const byDay = new Map<number, DevotionalDay>()

  for (const entry of entries) {
    byDay.set(entry.day, {
      day: entry.day,
      htmlPath: entry.htmlPath ?? null,
      audioPath: entry.audioPath ?? null,
      htmlFileName: entry.htmlFileName ?? null,
      audioFileName: entry.audioFileName ?? null,
    })
  }

  const result: DevotionalDay[] = []
  for (let day = 1; day <= totalDays; day += 1) {
    result.push(
      byDay.get(day) ?? {
        day,
        htmlPath: null,
        audioPath: null,
        htmlFileName: null,
        audioFileName: null,
      },
    )
  }

  return result
}

export function filterDevotionalDays(
  days: DevotionalDay[],
  filter: DevotionalFilter,
  search: string,
): DevotionalDay[] {
  const normalizedSearch = search.trim().toLowerCase()

  return days.filter((day) => {
    if (filter !== 'all' && getDayStatus(day) !== filter) {
      return false
    }

    if (!normalizedSearch) {
      return true
    }

    const dayLabel = `dia ${day.day}`
    return (
      String(day.day).includes(normalizedSearch) ||
      dayLabel.includes(normalizedSearch)
    )
  })
}

export function resolveAssetPath(assetPath: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const cleanPath = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath
  return `${cleanBase}${cleanPath}`
}

export function computeStats(days: DevotionalDay[]): DevotionalStats {
  let withHtml = 0
  let withAudio = 0
  let complete = 0
  let missing = 0

  for (const day of days) {
    const hasHtml = Boolean(day.htmlPath)
    const hasAudio = Boolean(day.audioPath)

    if (hasHtml) withHtml += 1
    if (hasAudio) withAudio += 1
    if (hasHtml && hasAudio) complete += 1
    if (!hasHtml && !hasAudio) missing += 1
  }

  return {
    total: days.length,
    withHtml,
    withAudio,
    complete,
    missing,
  }
}
