import { useCallback, useEffect, useRef, useState } from 'react'
import type { DevotionalDay, ThemeMode } from '../types/devotional'
import { hasAnyContent, resolveAssetPath } from '../utils/devotionals'
import styles from './DayViewer.module.css'

interface DayViewerProps {
  day: DevotionalDay
  theme: ThemeMode
  isCompleted: boolean
  onSetCompleted: (completed: boolean) => void
}

const DARK_STYLE_ID = 'gp-dark-mode'

function applyIframeTheme(doc: Document, theme: ThemeMode): void {
  const existing = doc.getElementById(DARK_STYLE_ID)
  if (theme === 'dark') {
    if (!existing && doc.head) {
      const style = doc.createElement('style')
      style.id = DARK_STYLE_ID
      style.textContent =
        ':root{color-scheme:dark}html{filter:invert(0.9) hue-rotate(180deg);background:#0f172a}img,video,picture,svg,.hero{filter:invert(1) hue-rotate(180deg)}'
      doc.head.appendChild(style)
    }
  } else if (existing) {
    existing.remove()
  }
}

async function isUrlCached(relativeOrResolvedUrl: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return false
  }

  try {
    const absoluteUrl = new URL(
      relativeOrResolvedUrl,
      window.location.href,
    ).toString()
    const match = await window.caches.match(absoluteUrl, {
      ignoreSearch: true,
      ignoreVary: true,
    })
    return Boolean(match)
  } catch {
    return false
  }
}

function OfflineIllustration() {
  return (
    <svg
      className={styles.offlineIllustration}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="52" fill="var(--offline-circle)" />
      <path
        d="M28 52a44 44 0 0 1 64 0"
        stroke="var(--offline-arc)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M38 63a30 30 0 0 1 44 0"
        stroke="var(--offline-arc)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M49 74a16 16 0 0 1 22 0"
        stroke="var(--offline-arc)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="60" cy="84" r="4.5" fill="var(--offline-arc)" />
      <path
        d="M32 34L88 90"
        stroke="var(--offline-circle)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M32 34L88 90"
        stroke="var(--offline-slash)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function DayViewer({
  day,
  theme,
  isCompleted,
  onSetCompleted,
}: DayViewerProps) {
  const hasContent = hasAnyContent(day)
  const [offlineUncachedPath, setOfflineUncachedPath] = useState<string | null>(
    null,
  )
  const [audioErrorPath, setAudioErrorPath] = useState<string | null>(null)
  const [loadedIframeKey, setLoadedIframeKey] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const loadedIframeKeyRef = useRef<string | null>(null)
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const isCompletedRef = useRef(isCompleted)
  const onSetCompletedRef = useRef(onSetCompleted)
  const themeRef = useRef(theme)

  useEffect(() => {
    onSetCompletedRef.current = onSetCompleted
  }, [onSetCompleted])

  useEffect(() => {
    themeRef.current = theme
    try {
      const doc = iframeRef.current?.contentDocument
      if (doc) {
        applyIframeTheme(doc, theme)
      }
    } catch {
      // Ignore cross-origin or detached document access
    }
  }, [theme, day.htmlPath])

  useEffect(() => {
    isCompletedRef.current = isCompleted
    try {
      const doc = iframeRef.current?.contentDocument
      if (!doc) return
      doc
        .querySelectorAll<HTMLInputElement>('input[data-reading]')
        .forEach((cb) => {
          cb.checked = isCompleted
        })
    } catch {
      // Ignore cross-origin or detached document access
    }
  }, [isCompleted, day.htmlPath])

  const iframeKey = day.htmlPath ? `${day.htmlPath}-${retryCount}` : null
  const isHtmlOfflineUnavailable = Boolean(
    day.htmlPath && offlineUncachedPath === day.htmlPath,
  )
  const isHtmlLoading = Boolean(
    iframeKey && !isHtmlOfflineUnavailable && loadedIframeKey !== iframeKey,
  )
  const isAudioError = Boolean(day.audioPath && audioErrorPath === day.audioPath)

  const checkOfflineCache = useCallback(async (htmlPath: string) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const cached = await isUrlCached(resolveAssetPath(htmlPath))
      return !cached
    }
    return false
  }, [])

  useEffect(() => {
    const htmlPath = day.htmlPath
    if (!htmlPath) return

    let cancelled = false

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      void checkOfflineCache(htmlPath).then((unavailable) => {
        if (!cancelled) {
          setOfflineUncachedPath(unavailable ? htmlPath : null)
        }
      })
    }

    if (typeof window === 'undefined') {
      return () => {
        cancelled = true
      }
    }

    const handleOnline = () => {
      setOfflineUncachedPath(null)
      setAudioErrorPath(null)
      setRetryCount((prev) => prev + 1)
    }

    const handleOffline = () => {
      if (iframeKey && loadedIframeKeyRef.current === iframeKey) {
        return
      }
      void checkOfflineCache(htmlPath).then((unavailable) => {
        if (!cancelled) {
          setOfflineUncachedPath(unavailable ? htmlPath : null)
        }
      })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      cancelled = true
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [checkOfflineCache, day.htmlPath, iframeKey])

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1)
    setAudioErrorPath(null)

    const htmlPath = day.htmlPath
    if (!htmlPath) return

    void checkOfflineCache(htmlPath).then((unavailable) => {
      setOfflineUncachedPath(unavailable ? htmlPath : null)
    })
  }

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
                <audio
                  key={`${day.audioPath}-${retryCount}`}
                  className={styles.audioPlayer}
                  controls
                  preload="metadata"
                  src={resolveAssetPath(day.audioPath)}
                  onError={() => {
                    if (
                      typeof navigator !== 'undefined' &&
                      navigator.onLine === false
                    ) {
                      setAudioErrorPath(day.audioPath)
                    }
                  }}
                >
                  Seu navegador não suporta a reprodução de áudio.
                </audio>
                {isAudioError && (
                  <p className={styles.audioOfflineNotice}>
                    Áudio indisponível offline. Conecte-se à internet para
                    ouvir.
                  </p>
                )}
              </section>
            )}

            {day.htmlPath ? (
              isHtmlOfflineUnavailable ? (
                <section
                  className={styles.offlineState}
                  aria-label={`Dia ${day.day} indisponível offline`}
                >
                  <OfflineIllustration />
                  <h3 className={styles.offlineTitle}>Sem internet</h3>
                  <p className={styles.offlineDescription}>
                    Conecte-se à internet para abrir este devocional pela
                    primeira vez.
                  </p>
                  <button
                    type="button"
                    className={styles.retryButton}
                    onClick={handleRetry}
                  >
                    Tentar novamente
                  </button>
                </section>
              ) : (
                <section
                  className={styles.htmlCard}
                  aria-label="Texto do devocional"
                >
                  {isHtmlLoading && (
                    <div
                      className={styles.loadingOverlay}
                      role="status"
                      aria-label={`Carregando Dia ${day.day}`}
                    >
                      <span className={styles.spinner} aria-hidden="true" />
                      <span className={styles.loadingText}>
                        Carregando devocional...
                      </span>
                    </div>
                  )}
                  <iframe
                    ref={iframeRef}
                    key={iframeKey ?? day.htmlPath}
                    className={styles.iframe}
                    title={`Devocional Dia ${day.day}`}
                    src={resolveAssetPath(day.htmlPath)}
                    onLoad={() => {
                      if (iframeKey) {
                        loadedIframeKeyRef.current = iframeKey
                        setLoadedIframeKey(iframeKey)
                      }
                      try {
                        const doc = iframeRef.current?.contentDocument
                        if (!doc) return
                        applyIframeTheme(doc, themeRef.current)
                        doc
                          .querySelectorAll<HTMLInputElement>(
                            'input[data-reading]',
                          )
                          .forEach((cb) => {
                            cb.checked = isCompletedRef.current
                            if (cb.dataset.gpSynced !== 'true') {
                              cb.dataset.gpSynced = 'true'
                              cb.addEventListener('change', () => {
                                onSetCompletedRef.current(cb.checked)
                              })
                            }
                          })
                      } catch {
                        // Ignore cross-origin or detached document access
                      }
                    }}
                  />
                </section>
              )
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
