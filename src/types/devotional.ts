export type DayStatus = 'complete' | 'html-only' | 'audio-only' | 'missing'

export type DevotionalFilter = 'all' | DayStatus

export interface DevotionalDay {
  day: number
  htmlPath: string | null
  audioPath: string | null
  htmlFileName: string | null
  audioFileName: string | null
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
