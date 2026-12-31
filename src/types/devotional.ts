export type DayStatus = 'complete' | 'html-only' | 'audio-only' | 'missing'

export type DevotionalFilter = 'all' | 'completed' | 'pending'

export type SidebarViewMode = 'weeks' | 'list'

export type ThemeMode = 'light' | 'dark'

export interface DevotionalDay {
  day: number
  htmlPath: string | null
  audioPath: string | null
  htmlFileName: string | null
  audioFileName: string | null
}

export interface DevotionalWeek {
  weekNumber: number
  startDay: number
  endDay: number
  startDateLabel: string
  endDateLabel: string
  days: DevotionalDay[]
}

export interface DevotionalManifest {
  totalDays: number
  days: DevotionalDay[]
}

export interface DevotionalStats {
  total: number
  withHtml: number
  withAudio: number
  complete: number
  missing: number
}
