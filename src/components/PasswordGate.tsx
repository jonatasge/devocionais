import { useState, type FormEvent } from 'react'
import styles from './PasswordGate.module.css'

interface PasswordGateProps {
  expectedPassword: string
  onUnlock: () => void
}

export function PasswordGate({ expectedPassword, onUnlock }: PasswordGateProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password === expectedPassword) {
      setError(false)
      onUnlock()
    } else {
      setError(true)
    }
  }

  return (
    <main className={styles.container}>
      <div className={styles.card}>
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

        <h1 className={styles.title}>Devocionais</h1>
        <p className={styles.subtitle}>Digite a senha para acessar o conteúdo.</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label} htmlFor="site-password">
            Senha de acesso
          </label>
          <input
            id="site-password"
            type="password"
            className={`${styles.input} ${error ? styles.inputError : ''}`}
            placeholder="Digite a senha"
            value={password}
            autoFocus
            autoComplete="current-password"
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError(false)
            }}
          />
          {error && (
            <p className={styles.error} role="alert">
              Senha incorreta. Tente novamente.
            </p>
          )}
          <button type="submit" className={styles.submitButton}>
            Entrar
          </button>
        </form>
      </div>
    </main>
  )
}
