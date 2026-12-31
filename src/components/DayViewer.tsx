import { useCallback, useEffect, useRef, useState } from 'react'
import type { DevotionalDay } from '../types/devotional'
import { hasAnyContent, resolveAssetPath } from '../utils/devotionals'
import styles from './DayViewer.module.css'

interface DayViewerProps {
  day: DevotionalDay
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
      viewBox="0 0 160 120"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="80" cy="60" r="52" fill="#f1f5f9" />
      <path
        d="M52 76h54a16 16 0 0 0 3.2-31.68A24 24 0 0 0 63.2 38.6 19 19 0 0 0 52 76Z"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M66 56h28M66 64h20"
        stroke="#94a3b8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="112" cy="78" r="17" fill="#0f172a" />
      <path
        d="M105.5 78.5a9.2 9.2 0 0 1 13 0M108.5 82a5 5 0 0 1 7 0"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M104 71l16 14"
        stroke="#f8fafc"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function DayViewer({ day }: DayViewerProps) {
  const hasContent = hasAnyContent(day)
  const [offlineUncachedPath, setOfflineUncachedPath] = useState<string | null>(
    null,
  )
  const [audioErrorPath, setAudioErrorPath] = useState<string | null>(null)
  const [loadedIframeKey, setLoadedIframeKey] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const loadedIframeKeyRef = useRef<string | null>(null)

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
                  <h3 className={styles.offlineTitle}>Você está offline</h3>
                  <p className={styles.offlineDescription}>
                    O devocional do Dia {day.day} ainda não está salvo no cache
                    deste dispositivo. Conecte-se à internet para carregá-lo —
                    depois disso, ele ficará disponível offline.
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
                    key={iframeKey ?? day.htmlPath}
                    className={styles.iframe}
                    title={`Devocional Dia ${day.day}`}
                    src={resolveAssetPath(day.htmlPath)}
                    onLoad={() => {
                      if (iframeKey) {
                        loadedIframeKeyRef.current = iframeKey
                        setLoadedIframeKey(iframeKey)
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
