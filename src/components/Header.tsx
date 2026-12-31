import type { DayStatus, DevotionalDay, ThemeMode } from '../types/devotional'
import { formatDayDate, getDayStatus } from '../utils/devotionals'
import { CheckIcon } from './CheckIcon'
import styles from './Header.module.css'

interface HeaderProps {
  day: DevotionalDay
  totalDays: number
  isMenuOpen: boolean
  isCompleted: boolean
  theme: ThemeMode
  onToggleCompleted: () => void
  onToggleMenu: () => void
  onToggleTheme: () => void
  onSelectDay: (day: number) => void
}

const STATUS_LABELS: Record<DayStatus, string> = {
  complete: 'Texto e Áudio',
  'html-only': 'Apenas Texto',
  'audio-only': 'Apenas Áudio',
  missing: 'Sem arquivos',
}

const STATUS_CLASS: Record<DayStatus, string> = {
  complete: styles.statusComplete,
  'html-only': styles.statusHtmlOnly,
  'audio-only': styles.statusAudioOnly,
  missing: styles.statusMissing,
}

export function Header({
  day,
  totalDays,
  isMenuOpen,
  isCompleted,
  theme,
  onToggleCompleted,
  onToggleMenu,
  onToggleTheme,
  onSelectDay,
}: HeaderProps) {
  const status = getDayStatus(day)

  return (
    <header className={styles.header}>
      <div className={styles.headerInfo}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label={isMenuOpen ? 'Recolher menu' : 'Abrir menu'}
          aria-expanded={isMenuOpen}
          onClick={onToggleMenu}
        >
          {isMenuOpen ? (
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>

        <div className={styles.brand}>
          <svg
            aria-hidden="true"
            className={styles.brandLogo}
            viewBox="0 0 1406 1627"
          >
            <path
              fillRule="evenodd"
              fill="currentColor"
              d="M278 1626 L1128 1627 L969 1329 L703 1485 L436 1329Z M1406 1114 L1217 1627 L1404 1627Z M0 1113 L1 1627 L189 1627Z M1342 1110 L1022 1298 L1170 1577Z M63 1109 L235 1578 L384 1298Z M703 854 L465 1275 L702 1414 L940 1275Z M674 299 L682 435 L534 428 L533 484 L682 478 L674 767 L735 767 L728 478 L876 485 L876 428 L728 435 L735 299Z M0 0 L0 991 L64 991 L65 64 L1340 64 L1341 991 L1404 991 L1404 0Z"
            />
          </svg>
          <span className={styles.brandText}>GOD PROVIDER CHURCH</span>
        </div>

        <span className={styles.separator} aria-hidden="true">
          -
        </span>

        <h2 className={styles.dayHeading}>
          Dia {day.day}{' '}
          <span className={styles.dayDate}>({formatDayDate(day.day)})</span>
        </h2>

        <span className={`${styles.statusBadge} ${STATUS_CLASS[status]}`}>
          {STATUS_LABELS[status]}
        </span>

        <button
          type="button"
          className={styles.themeButton}
          aria-label={
            theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'
          }
          title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? (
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
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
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
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </div>

      <div className={styles.navButtons}>
        <button
          type="button"
          className={`${styles.completeButton} ${
            isCompleted ? styles.completeButtonActive : ''
          }`}
          aria-label={isCompleted ? 'Concluído' : 'Marcar concluído'}
          aria-pressed={isCompleted}
          onClick={onToggleCompleted}
        >
          <CheckIcon size={16} />
          <span className={styles.buttonLabel}>
            {isCompleted ? 'Concluído' : 'Marcar concluído'}
          </span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${styles.navButtonPrev}`}
          aria-label="Anterior"
          disabled={day.day <= 1}
          onClick={() => onSelectDay(day.day - 1)}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className={styles.buttonLabel}>Anterior</span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${styles.navButtonNext}`}
          aria-label="Próximo"
          disabled={day.day >= totalDays}
          onClick={() => onSelectDay(day.day + 1)}
        >
          <span className={styles.buttonLabel}>Próximo</span>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </header>
  )
}
