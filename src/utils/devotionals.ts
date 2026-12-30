import type {
  DayStatus,
  DevotionalDay,
  DevotionalFilter,
  DevotionalStats,
  DevotionalWeek,
} from '../types/devotional'

const START_YEAR = 2026
const START_MONTH_INDEX = 7 // August (0-based)
const START_DAY_OF_MONTH = 4 // August 4, 2026 (Tuesday)

export const WEEKDAY_LABELS = ['Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom', 'Seg'] as const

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
  completedDays: Set<number> = new Set(),
): DevotionalDay[] {
  const normalizedSearch = search.trim().toLowerCase()

  return days.filter((day) => {
    if (filter === 'completed') {
      if (!completedDays.has(day.day)) {
        return false
      }
    } else if (filter === 'pending') {
      if (completedDays.has(day.day)) {
        return false
      }
    } else if (filter !== 'all' && getDayStatus(day) !== filter) {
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

export function getDayDate(day: number): Date {
  return new Date(Date.UTC(START_YEAR, START_MONTH_INDEX, START_DAY_OF_MONTH + (day - 1)))
}

export function formatDayDate(day: number): string {
  const date = getDayDate(day)
  const dd = String(date.getUTCDate()).padStart(2, '0')
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

export function getWeekNumber(day: number): number {
  return Math.floor((day - 1) / 7) + 1
}

export function getTodayDevotionalDay(
  totalDays: number,
  referenceDate: Date = new Date(),
): number {
  const todayUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )
  const startUtc = Date.UTC(START_YEAR, START_MONTH_INDEX, START_DAY_OF_MONTH)
  const diffDays = Math.floor((todayUtc - startUtc) / 86_400_000) + 1
  return Math.min(Math.max(diffDays, 1), Math.max(totalDays, 1))
}

export function groupDaysByWeek(days: DevotionalDay[]): DevotionalWeek[] {
  const weeksMap = new Map<number, DevotionalDay[]>()

  for (const day of days) {
    const weekNumber = getWeekNumber(day.day)
    const bucket = weeksMap.get(weekNumber)
    if (bucket) {
      bucket.push(day)
    } else {
      weeksMap.set(weekNumber, [day])
    }
  }

  const weeks: DevotionalWeek[] = []
  for (const [weekNumber, weekDays] of weeksMap.entries()) {
    const startDay = (weekNumber - 1) * 7 + 1
    const endDay = weekNumber * 7
    weeks.push({
      weekNumber,
      startDay,
      endDay,
      startDateLabel: formatDayDate(startDay),
      endDateLabel: formatDayDate(endDay),
      days: weekDays,
    })
  }

  return weeks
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
