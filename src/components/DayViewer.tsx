import type { DayStatus, DevotionalDay } from '../types/devotional'
import {
  formatDayDate,
  getDayStatus,
  hasAnyContent,
  resolveAssetPath,
} from '../utils/devotionals'
import styles from './DayViewer.module.css'

interface DayViewerProps {
  day: DevotionalDay
  totalDays: number
  isMenuOpen: boolean
  onToggleMenu: () => void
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

export function DayViewer({
  day,
  totalDays,
  isMenuOpen,
  onToggleMenu,
  onSelectDay,
}: DayViewerProps) {
  const status = getDayStatus(day)
  const hasContent = hasAnyContent(day)

  return (
    <main className={styles.viewer}>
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
          <h2 className={styles.dayHeading}>
            Dia {day.day}{' '}
            <span className={styles.dayDate}>({formatDayDate(day.day)})</span>
          </h2>
          <span className={`${styles.statusBadge} ${STATUS_CLASS[status]}`}>
            {STATUS_LABELS[status]}
          </span>
        </div>

        <div className={styles.navButtons}>
          <button
            type="button"
            className={styles.navButton}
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
            Anterior
          </button>
          <button
            type="button"
            className={styles.navButton}
            disabled={day.day >= totalDays}
            onClick={() => onSelectDay(day.day + 1)}
          >
            Próximo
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

      <div className={styles.content}>
        {!hasContent ? (
          <section
            className={styles.emptyState}
            aria-label={`Dia ${day.day} sem arquivos`}
          >
            <h3 className={styles.emptyTitle}>
              Nenhum arquivo disponível para o Dia {day.day}
            </h3>
            <p className={styles.emptyDescription}>
              Este dia está reservado na lista e será preenchido assim que os
              arquivos faltantes forem adicionados ao projeto.
            </p>
          </section>
        ) : (
          <>
            {day.audioPath && (
              <section
                className={styles.audioCard}
                aria-label="Áudio do devocional"
              >
                <div className={styles.sectionHeader}>
                  <h3 className={styles.sectionTitle}>Áudio Devocional</h3>
                  {day.audioFileName && (
                    <span className={styles.fileName}>{day.audioFileName}</span>
                  )}
                </div>
                <audio
                  key={day.audioPath}
                  className={styles.audioPlayer}
                  controls
                  preload="metadata"
                  src={resolveAssetPath(day.audioPath)}
                >
                  Seu navegador não suporta a reprodução de áudio.
                </audio>
              </section>
            )}

            {day.htmlPath ? (
              <section
                className={styles.htmlCard}
                aria-label="Texto do devocional"
              >
                <iframe
                  key={day.htmlPath}
                  className={styles.iframe}
                  title={`Devocional Dia ${day.day}`}
                  src={resolveAssetPath(day.htmlPath)}
                />
              </section>
            ) : (
              <section className={styles.emptyState}>
                <h3 className={styles.emptyTitle}>
                  Texto HTML não disponível para o Dia {day.day}
                </h3>
                <p className={styles.emptyDescription}>
                  Apenas o áudio foi encontrado para este dia. O arquivo HTML
                  poderá ser adicionado depois.
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}
