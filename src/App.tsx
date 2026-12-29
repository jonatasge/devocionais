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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false)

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
    setIsMobileMenuOpen(false)
  }

  return (
    <div className={styles.layout}>
      <div className={styles.mobileTopBar}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Abrir lista de dias"
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        >
          ☰ Dias (Dia {selectedDay.day})
        </button>
        <span className={styles.mobileTitle}>Central de Devocionais</span>
      </div>

      {isMobileMenuOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Fechar fundo do menu"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <Sidebar
        days={filteredDays}
        selectedDay={selectedDay.day}
        filter={filter}
        search={search}
        stats={stats}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onSelectDay={handleSelectDay}
        onFilterChange={setFilter}
        onSearchChange={setSearch}
      />
      <DayViewer
        day={selectedDay}
        totalDays={days.length}
        onSelectDay={handleSelectDay}
      />
    </div>
  )
}

export default App
