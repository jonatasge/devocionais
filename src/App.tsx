import { useEffect, useMemo, useState } from 'react'
import styles from './App.module.css'
import { DayViewer } from './components/DayViewer'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import type {
  DevotionalDay,
  DevotionalFilter,
  DevotionalManifest,
} from './types/devotional'
import {
  buildDaysList,
  computeStats,
  filterDevotionalDays,
  formatDayDate,
  resolveAssetPath,
} from './utils/devotionals'
import { buildDayHash, parseDayFromHash } from './utils/routing'
import {
  loadCompletedDays,
  loadMenuOpenPreference,
  saveCompletedDays,
  saveMenuOpenPreference,
} from './utils/storage'

const DEFAULT_TOTAL_DAYS = 149
const MOBILE_BREAKPOINT = 768

interface AppProps {
  initialManifest?: DevotionalManifest
}

export function App({ initialManifest }: AppProps) {
  const [days, setDays] = useState<DevotionalDay[]>(() =>
    initialManifest
      ? buildDaysList(initialManifest.totalDays, initialManifest.days)
      : buildDaysList(DEFAULT_TOTAL_DAYS, []),
  )
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(() => {
    if (typeof window === 'undefined') return 1
    return parseDayFromHash(window.location.hash) ?? 1
  })
  const [filter, setFilter] = useState<DevotionalFilter>('all')
  const [search, setSearch] = useState<string>('')
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(() => {
    const defaultOpen =
      typeof window !== 'undefined'
        ? window.innerWidth > MOBILE_BREAKPOINT
        : true
    return loadMenuOpenPreference(defaultOpen)
  })
  const [completedDays, setCompletedDays] = useState<Set<number>>(() =>
    loadCompletedDays(),
  )

  useEffect(() => {
    if (initialManifest) return

    let cancelled = false

    fetch(resolveAssetPath('/devocionais/manifest.json'))
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load manifest: ${res.status}`)
        }
        return res.json() as Promise<DevotionalManifest>
      })
      .then((manifest) => {
        if (cancelled) return
        const total = Math.max(manifest.totalDays || DEFAULT_TOTAL_DAYS, 1)
        setDays(buildDaysList(total, manifest.days ?? []))
      })
      .catch(() => {
        // Keep default 1..148 empty day list when manifest is not yet generated
      })

    return () => {
      cancelled = true
    }
  }, [initialManifest])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const syncFromHash = () => {
      const parsed = parseDayFromHash(window.location.hash)
      if (parsed !== null && parsed <= days.length) {
        setSelectedDayNumber(parsed)
      }
    }

    if (!parseDayFromHash(window.location.hash)) {
      window.history.replaceState(null, '', buildDayHash(selectedDayNumber))
    }

    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [days.length, selectedDayNumber])

  const stats = useMemo(() => computeStats(days), [days])

  const filteredDays = useMemo(
    () => filterDevotionalDays(days, filter, search, completedDays),
    [days, filter, search, completedDays],
  )

  const selectedDay = useMemo(
    () => days.find((d) => d.day === selectedDayNumber) ?? days[0],
    [days, selectedDayNumber],
  )

  useEffect(() => {
    document.title = `God Provider Church - Dia ${selectedDay.day} (${formatDayDate(selectedDay.day)})`
  }, [selectedDay.day])

  const updateMenuOpen = (nextOrUpdater: boolean | ((prev: boolean) => boolean)) => {
    setIsMenuOpen((prev) => {
      const next =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater
      saveMenuOpenPreference(next)
      return next
    })
  }

  const handleSelectDay = (day: number) => {
    setSelectedDayNumber(day)
    if (typeof window !== 'undefined') {
      const targetHash = buildDayHash(day)
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash
      }
      if (window.innerWidth <= MOBILE_BREAKPOINT) {
        updateMenuOpen(false)
      }
    }
  }

  const handleToggleCompleted = (day: number) => {
    setCompletedDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) {
        next.delete(day)
      } else {
        next.add(day)
      }
      saveCompletedDays(next)
      return next
    })
  }

  return (
    <div className={styles.layout}>
      <Header
        day={selectedDay}
        totalDays={days.length}
        isMenuOpen={isMenuOpen}
        isCompleted={completedDays.has(selectedDay.day)}
        onToggleCompleted={() => handleToggleCompleted(selectedDay.day)}
        onToggleMenu={() => updateMenuOpen((prev) => !prev)}
        onSelectDay={handleSelectDay}
      />

      <div className={styles.workspace}>
        {isMenuOpen && (
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Fechar fundo do menu"
            onClick={() => updateMenuOpen(false)}
          />
        )}

        <Sidebar
          days={filteredDays}
          selectedDay={selectedDay.day}
          filter={filter}
          search={search}
          stats={stats}
          completedDays={completedDays}
          isOpen={isMenuOpen}
          onSelectDay={handleSelectDay}
          onFilterChange={setFilter}
          onSearchChange={setSearch}
        />

        <DayViewer day={selectedDay} />
      </div>
    </div>
  )
}

export default App
