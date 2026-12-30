import type { DevotionalDay } from '../types/devotional'
import { hasAnyContent, resolveAssetPath } from '../utils/devotionals'
import styles from './DayViewer.module.css'

interface DayViewerProps {
  day: DevotionalDay
}

export function DayViewer({ day }: DayViewerProps) {
  const hasContent = hasAnyContent(day)

  return (
    <main className={styles.viewer}>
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
