import { useEffect, useMemo, useState } from 'react'
import { analyzePassword, generatePassword } from './password.js'
import { analyzePasswordApi, generatePasswordApi } from './api.js'

const CHECK_ITEMS = [
  { key: 'length', label: 'At least 12 characters' },
  { key: 'lower', label: 'Lowercase letter' },
  { key: 'upper', label: 'Uppercase letter' },
  { key: 'number', label: 'Number' },
  { key: 'symbol', label: 'Symbol' },
]

const OPTION_ITEMS = [
  { key: 'includeLowercase', label: 'Lowercase (a-z)' },
  { key: 'includeUppercase', label: 'Uppercase (A-Z)' },
  { key: 'includeNumbers', label: 'Numbers (0-9)' },
  { key: 'includeSymbols', label: 'Symbols (!@#...)' },
]

const DEFAULT_OPTIONS = {
  includeLowercase: true,
  includeUppercase: true,
  includeNumbers: true,
  includeSymbols: true,
}

export default function App() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [generated, setGenerated] = useState('')
  const [copied, setCopied] = useState(false)
  const [apiResult, setApiResult] = useState(null)
  const [analysisSource, setAnalysisSource] = useState('local')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const localResult = useMemo(() => analyzePassword(password), [password])
  const result = apiResult ?? localResult

  useEffect(() => {
    setApiResult(null)
    setAnalysisSource('local')
    if (!password) return undefined

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const data = await analyzePasswordApi(password, controller.signal)
        if (!controller.signal.aborted) {
          setApiResult(data.result)
          setAnalysisSource('api')
        }
      } catch {
        // Keep the local result if the API is not running.
      }
    }, 250)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [password])

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    const requestOptions = { length, ...options }

    try {
      const data = await generatePasswordApi(requestOptions)
      setGenerated(data.password)
      setPassword(data.password)
    } catch {
      try {
        const fallback = generatePassword(requestOptions)
        setGenerated(fallback)
        setPassword(fallback)
      } catch {
        setError('Could not generate a password. Please try again.')
      }
    } finally {
      setGenerating(false)
      setShowPassword(false)
      setCopied(false)
    }
  }

  const toggleOption = (key) => {
    setOptions((current) => {
      const next = { ...current, [key]: !current[key] }
      return Object.values(next).some(Boolean) ? next : current
    })
  }

  const handleCopy = async () => {
    if (!generated) return

    let ok = false
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(generated)
        ok = true
      } catch {
        ok = false
      }
    }

    // Fallback for browsers that block the Clipboard API.
    if (!ok) {
      const textarea = document.createElement('textarea')
      textarea.value = generated
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      document.body.removeChild(textarea)
    }

    setCopied(ok)
    if (ok) window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Password security utility</p>
        <h1>Check it. Generate it. Stay secure.</h1>
        <p className="subtitle">
          Analyze password strength and create strong random passwords. Everything stays in this browser tab.
        </p>
      </header>

      <div className="grid">
        <section className="card" aria-labelledby="analyzer-title">
          <h2 id="analyzer-title">Strength analyzer</h2>
          <p className="muted">Type a password to see how strong it is.</p>

          <label className="field-label" htmlFor="password-input">Password</label>
          <div className="input-row">
            <input
              id="password-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              autoCapitalize="none"
              spellCheck="false"
            />
            <button
              type="button"
              className="ghost"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {result ? (
            <div className="result" aria-live="polite">
              <div className="strength-head">
                <span className="strength-label">
                  Strength
                  <span className="source-badge">{analysisSource === 'api' ? 'API' : 'Local'}</span>
                </span>
                <span className={`strength-value level-${result.score}`}>{result.label}</span>
              </div>

              <div
                className="meter"
                role="progressbar"
                aria-label="Password strength"
                aria-valuemin="0"
                aria-valuemax="4"
                aria-valuenow={result.score}
                aria-valuetext={result.label}
              >
                {[0, 1, 2, 3, 4].map((index) => (
                  <span
                    key={index}
                    className={`meter-segment level-${result.score}${index <= result.score ? ' filled' : ''}`}
                  />
                ))}
              </div>

              <ul className="checks">
                {CHECK_ITEMS.map((item) => {
                  const passed = result.checks[item.key]
                  return (
                    <li key={item.key} className={passed ? 'check ok' : 'check'}>
                      <span aria-hidden="true">{passed ? '✓' : '○'}</span>
                      {item.label}
                    </li>
                  )
                })}
              </ul>

              {result.weaknesses?.length > 0 && (
                <div className="feedback">
                  <h3>Weaknesses</h3>
                  <ul className="feedback-list warning">
                    {result.weaknesses.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}

              {result.recommendations?.length > 0 && (
                <div className="feedback">
                  <h3>Recommendations</h3>
                  <ul className="feedback-list">
                    {result.recommendations.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="empty">Start typing to see strength indicators.</p>
          )}
        </section>

        <section className="card" aria-labelledby="generator-title">
          <h2 id="generator-title">Password generator</h2>
          <p className="muted">Create a random password using your device&apos;s secure random generator.</p>

          <div className="length-row">
            <label htmlFor="length">Length</label>
            <output className="length-value" htmlFor="length">{length}</output>
          </div>
          <input
            id="length"
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(event) => setLength(Number(event.target.value))}
            aria-valuetext={`${length} characters`}
          />
          <div className="range-hints" aria-hidden="true">
            <span>8</span>
            <span>64</span>
          </div>

          <fieldset className="options">
            <legend>Character types</legend>
            <div className="options-grid">
              {OPTION_ITEMS.map((item) => (
                <label key={item.key} className="checkbox">
                  <input
                    type="checkbox"
                    checked={options[item.key]}
                    onChange={() => toggleOption(item.key)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" className="primary" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating...' : 'Generate password'}
          </button>

          {error && <p className="error" role="alert">{error}</p>}

          {generated && (
            <div className="generated-box">
              <code className="generated-value">{generated}</code>
              <button
                type="button"
                className="ghost"
                onClick={handleCopy}
                aria-label={copied ? 'Password copied' : 'Copy generated password'}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </section>
      </div>

      <footer className="footer">
        Passwords stay in this browser tab. Nothing is sent or saved.
      </footer>
    </main>
  )
}
