import { useEffect, useMemo, useState } from 'react'
import styles from './App.module.css'
import { DayViewer } from './components/DayViewer'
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
  resolveAssetPath,
} from './utils/devotionals'

const DEFAULT_TOTAL_DAYS = 148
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
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1)
  const [filter, setFilter] = useState<DevotionalFilter>('all')
  const [search, setSearch] = useState<string>('')
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > MOBILE_BREAKPOINT : true,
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

  const stats = useMemo(() => computeStats(days), [days])

  const filteredDays = useMemo(
    () => filterDevotionalDays(days, filter, search),
    [days, filter, search],
  )

  const selectedDay = useMemo(
    () => days.find((d) => d.day === selectedDayNumber) ?? days[0],
    [days, selectedDayNumber],
  )

  const handleSelectDay = (day: number) => {
    setSelectedDayNumber(day)
    if (typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT) {
      setIsMenuOpen(false)
    }
  }

  return (
    <div className={styles.layout}>
      {isMenuOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Fechar fundo do menu"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <Sidebar
        days={filteredDays}
        selectedDay={selectedDay.day}
        filter={filter}
        search={search}
        stats={stats}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onSelectDay={handleSelectDay}
        onFilterChange={setFilter}
        onSearchChange={setSearch}
      />

      <DayViewer day={selectedDay} />

      <button
        type="button"
        className={styles.floatingMenuButton}
        aria-label={isMenuOpen ? 'Recolher menu' : 'Abrir menu'}
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((prev) => !prev)}
      >
        {isMenuOpen ? '✕ Recolher menu' : `☰ Dia ${selectedDay.day}`}
      </button>
    </div>
  )
}

export default App
