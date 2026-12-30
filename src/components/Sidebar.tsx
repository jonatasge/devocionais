import type {
  DevotionalDay,
  DevotionalFilter,
  DevotionalStats,
} from '../types/devotional'
import { getDayStatus } from '../utils/devotionals'
import styles from './Sidebar.module.css'

interface SidebarProps {
  days: DevotionalDay[]
  selectedDay: number
  filter: DevotionalFilter
  search: string
  stats: DevotionalStats
  isOpen?: boolean
  onClose?: () => void
  onSelectDay: (day: number) => void
  onFilterChange: (filter: DevotionalFilter) => void
  onSearchChange: (search: string) => void
}

const FILTER_OPTIONS: Array<{ value: DevotionalFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'complete', label: 'Completos' },
  { value: 'html-only', label: 'Só texto' },
  { value: 'audio-only', label: 'Só áudio' },
  { value: 'missing', label: 'Faltantes' },
]

export function Sidebar({
  days,
  selectedDay,
  filter,
  search,
  stats,
  isOpen = false,
  onClose,
  onSelectDay,
  onFilterChange,
  onSearchChange,
}: SidebarProps) {
  return (
    <aside
      className={`${styles.sidebar} ${
        isOpen ? styles.sidebarOpen : styles.sidebarCollapsed
      }`}
      aria-label="Lista de devocionais"
    >
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.title}>Central de Devocionais</h1>
          {onClose && (
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Fechar lista de dias"
              onClick={onClose}
            >
              ✕
            </button>
          )}
        </div>
        <p className={styles.subtitle}>
          {stats.total} dias cadastrados
        </p>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.withHtml}</span>
            <span className={styles.statLabel}>Textos</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.withAudio}</span>
            <span className={styles.statLabel}>Áudios</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.missing}</span>
            <span className={styles.statLabel}>Faltantes</span>
          </div>
        </div>
      </div>

      <div className={styles.controls}>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Buscar dia (ex: 14)..."
          aria-label="Buscar dia"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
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
      ) : (
        <ul className={styles.list}>
          {days.map((item) => {
            const status = getDayStatus(item)
            const isSelected = item.day === selectedDay
            const isMissing = status === 'missing'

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
                  <span className={styles.dayTitle}>Dia {item.day}</span>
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
