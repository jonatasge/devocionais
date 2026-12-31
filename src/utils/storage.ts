import type { SidebarViewMode, ThemeMode } from '../types/devotional'

const COMPLETED_STORAGE_KEY = 'devocionais:completed'
const MENU_OPEN_STORAGE_KEY = 'devocionais:menuOpen'
const VIEW_MODE_STORAGE_KEY = 'devocionais:viewMode'
const AUTH_STORAGE_KEY = 'devocionais:authenticated'
const THEME_STORAGE_KEY = 'devocionais:theme'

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

export function loadMenuOpenPreference(fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback

  try {
    const raw = window.localStorage.getItem(MENU_OPEN_STORAGE_KEY)
    if (raw === 'true') return true
    if (raw === 'false') return false
    return fallback
  } catch {
    return fallback
  }
}

export function saveMenuOpenPreference(isOpen: boolean): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(MENU_OPEN_STORAGE_KEY, String(isOpen))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadViewModePreference(
  fallback: SidebarViewMode = 'weeks',
): SidebarViewMode {
  if (typeof window === 'undefined') return fallback

  try {
    const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    if (raw === 'weeks' || raw === 'list') return raw
    return fallback
  } catch {
    return fallback
  }
}

export function saveViewModePreference(mode: SidebarViewMode): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode)
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadAuthState(): boolean {
  if (typeof window === 'undefined') return false

  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveAuthState(authenticated: boolean): void {
  if (typeof window === 'undefined') return

  try {
    if (authenticated) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'true')
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadThemePreference(): ThemeMode {
  if (typeof window === 'undefined') return 'light'

  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    // Ignore storage errors
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }

  return 'light'
}

export function saveThemePreference(theme: ThemeMode): void {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
