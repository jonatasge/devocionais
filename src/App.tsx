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

  useEffect(() => {
    if (initialManifest) return

    let cancelled = false

    fetch('/devocionais/manifest.json')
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

  return (
    <div className={styles.layout}>
      <Sidebar
        days={filteredDays}
        selectedDay={selectedDay.day}
        filter={filter}
        search={search}
        stats={stats}
        onSelectDay={setSelectedDayNumber}
        onFilterChange={setFilter}
        onSearchChange={setSearch}
      />
      <DayViewer
        day={selectedDay}
        totalDays={days.length}
        onSelectDay={setSelectedDayNumber}
      />
    </div>
  )
}

export default App
