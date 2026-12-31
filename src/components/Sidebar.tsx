import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  DevotionalDay,
  DevotionalFilter,
  DevotionalStats,
  SidebarViewMode,
} from '../types/devotional'
import {
  WEEKDAY_LABELS,
  formatDayDate,
  getDayStatus,
  getTodayDevotionalDay,
  groupDaysByWeek,
} from '../utils/devotionals'
import { CheckIcon } from './CheckIcon'
import {
  loadViewModePreference,
  saveViewModePreference,
} from '../utils/storage'
import styles from './Sidebar.module.css'

interface SidebarProps {
  days: DevotionalDay[]
  selectedDay: number
  filter: DevotionalFilter
  search: string
  stats: DevotionalStats
  completedDays: Set<number>
  isOpen?: boolean
  onSelectDay: (day: number) => void
  onFilterChange: (filter: DevotionalFilter) => void
  onSearchChange: (search: string) => void
}

const FILTER_OPTIONS: Array<{ value: DevotionalFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Não concluídos' },
  { value: 'completed', label: 'Concluídos' },
]

export function Sidebar({
  days,
  selectedDay,
  filter,
  search,
  stats,
  completedDays,
  isOpen = false,
  onSelectDay,
  onFilterChange,
  onSearchChange,
}: SidebarProps) {
  const [viewMode, setViewMode] = useState<SidebarViewMode>(() =>
    loadViewModePreference('weeks'),
  )

  const handleViewModeChange = (mode: SidebarViewMode) => {
    setViewMode(mode)
    saveViewModePreference(mode)
  }
  const weeksContainerRef = useRef<HTMLDivElement | null>(null)
  const listContainerRef = useRef<HTMLUListElement | null>(null)

  const weeks = useMemo(() => groupDaysByWeek(days), [days])

  useEffect(() => {
    if (!isOpen) return

    const container =
      viewMode === 'weeks'
        ? weeksContainerRef.current
        : listContainerRef.current
    if (!container) return

    const activeElement =
      (viewMode === 'weeks'
        ? container.querySelector<HTMLElement>('[data-active-week="true"]')
        : null) ?? container.querySelector<HTMLElement>('[aria-current="true"]')

    activeElement?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [selectedDay, viewMode, isOpen, days.length])

  return (
    <aside
      className={`${styles.sidebar} ${
        isOpen ? styles.sidebarOpen : styles.sidebarCollapsed
      }`}
      aria-label="Lista de devocionais"
    >
      <div className={styles.header}>
        <div className={styles.progressRow}>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-label={`Progresso: ${completedDays.size} de ${stats.total} dias concluídos`}
            aria-valuenow={completedDays.size}
            aria-valuemin={0}
            aria-valuemax={stats.total}
          >
            <div
              className={styles.progressFill}
              style={{
                width: `${
                  stats.total > 0
                    ? Math.round((completedDays.size / stats.total) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
          <span className={styles.progressCount}>
            {completedDays.size}/{stats.total}
          </span>
          <button
            type="button"
            className={styles.todayButton}
            onClick={() => onSelectDay(getTodayDevotionalDay(stats.total))}
          >
            Hoje
          </button>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.searchRow}>
          <button
            type="button"
            className={styles.viewToggleButton}
            aria-label={
              viewMode === 'weeks'
                ? 'Visualização em semanas (alternar para lista)'
                : 'Visualização em lista (alternar para semanas)'
            }
            title={
              viewMode === 'weeks'
                ? 'Visualização em semanas (alternar para lista)'
                : 'Visualização em lista (alternar para semanas)'
            }
            onClick={() =>
              handleViewModeChange(viewMode === 'weeks' ? 'list' : 'weeks')
            }
          >
            {viewMode === 'weeks' ? (
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            )}
          </button>

          <input
            type="search"
            className={styles.searchInput}
            placeholder="Buscar dia (ex: 14)..."
            aria-label="Buscar dia"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div className={styles.filterRow} role="group" aria-label="Filtrar dias">
          {FILTER_OPTIONS.map((option) => {
            const isActive = filter === option.value
            return (
              <button
                key={option.value}
                type="button"
                className={`${styles.filterButton} ${
                  isActive ? styles.filterButtonActive : ''
                }`}
                aria-pressed={isActive}
                onClick={() => onFilterChange(option.value)}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {days.length === 0 ? (
        <div className={styles.emptyList}>
          Nenhum dia encontrado para este filtro.
        </div>
      ) : viewMode === 'weeks' ? (
        <div
          ref={weeksContainerRef}
          className={styles.weeksContainer}
          aria-label="Calendário por semanas"
        >
          {weeks.map((week) => {
            const daysByNumber = new Map(week.days.map((d) => [d.day, d]))
            const audioDays = week.days.filter((d) => Boolean(d.audioPath))
            const isActiveWeek = week.days.some((d) => d.day === selectedDay)

            return (
              <section
                key={week.weekNumber}
                className={styles.weekCard}
                aria-label={`Semana ${week.weekNumber}`}
                data-active-week={isActiveWeek ? 'true' : undefined}
              >
                <div className={styles.weekHeader}>
                  <div>
                    <h2 className={styles.weekTitle}>
                      Semana {week.weekNumber}
                    </h2>
                    <span className={styles.weekRange}>
                      {week.startDateLabel} – {week.endDateLabel}
                    </span>
                  </div>
                  <span className={styles.weekAudioCount}>
                    {audioDays.length} {audioDays.length === 1 ? 'áudio' : 'áudios'}
                  </span>
                </div>

                <div className={styles.calendarGrid}>
                  {WEEKDAY_LABELS.map((label) => (
                    <span key={label} className={styles.weekdayHeader}>
                      {label}
                    </span>
                  ))}

                  {Array.from({ length: 7 }, (_, offset) => {
                    const dayNum = week.startDay + offset
                    const item = daysByNumber.get(dayNum)

                    if (!item) {
                      return (
                        <span
                          key={dayNum}
                          className={styles.calendarCellEmpty}
                          aria-hidden="true"
                        />
                      )
                    }

                    const status = getDayStatus(item)
                    const isSelected = item.day === selectedDay
                    const isMissing = status === 'missing'
                    const isCompleted = completedDays.has(item.day)
                    const dateLabel = formatDayDate(item.day)

                    return (
                      <button
                        key={item.day}
                        type="button"
                        className={`${styles.calendarCell} ${
                          isSelected ? styles.calendarCellSelected : ''
                        } ${isMissing ? styles.calendarCellMissing : ''} ${
                          isCompleted ? styles.calendarCellCompleted : ''
                        }`}
                        aria-label={`Dia ${item.day} (${dateLabel})${
                          isCompleted ? ' - Concluído' : ''
                        }${isMissing ? ' - Sem arquivos' : ''}`}
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => onSelectDay(item.day)}
                      >
                        <span className={styles.cellDay}>
                          {isCompleted && (
                            <span className={styles.cellCheck} aria-hidden="true">
                              <CheckIcon size={11} />
                            </span>
                          )}
                          {item.day}
                        </span>
                        <span className={styles.cellDate}>{dateLabel}</span>
                        <span className={styles.cellDots}>
                          {item.htmlPath && (
                            <span className={styles.dotHtml} title="HTML" />
                          )}
                          {item.audioPath && (
                            <span className={styles.dotAudio} title="Áudio" />
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <ul ref={listContainerRef} className={styles.list}>
          {days.map((item) => {
            const status = getDayStatus(item)
            const isSelected = item.day === selectedDay
            const isMissing = status === 'missing'
            const isCompleted = completedDays.has(item.day)

            return (
              <li key={item.day} className={styles.listItem}>
                <button
                  type="button"
                  className={`${styles.dayButton} ${
                    isSelected ? styles.dayButtonSelected : ''
                  } ${isMissing ? styles.dayButtonMissing : ''}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onSelectDay(item.day)}
                >
                  <span className={styles.dayTitle}>
                    {isCompleted && (
                      <span className={styles.listCheck} aria-label="Concluído">
                        <CheckIcon size={14} />
                      </span>
                    )}
                    Dia {item.day} ({formatDayDate(item.day)})
                  </span>
                  <span className={styles.badges}>
                    {item.htmlPath && (
                      <span className={`${styles.badge} ${styles.badgeHtml}`}>
                        HTML
                      </span>
                    )}
                    {item.audioPath && (
                      <span className={`${styles.badge} ${styles.badgeAudio}`}>
                        Áudio
                      </span>
                    )}
                    {isMissing && (
                      <span className={`${styles.badge} ${styles.badgeMissing}`}>
                        Sem arquivos
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}
