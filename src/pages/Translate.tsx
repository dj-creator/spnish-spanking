import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SpeakButton from '../components/SpeakButton'
import { speak } from '../lib/speech'

type Result = {
  translation: string
  formal: string
  literal: string
  notes: string[]
  words: { es: string; en: string }[]
}

type HistoryItem = { en: string; es: string }

const HISTORY_KEY = 'spnish-spanking:translations:v1'
const EXAMPLES = [
  'What’s up, dude? Want to grab some tacos?',
  'Can you bring me the check, please?',
  'I’ll be there in a minute.',
  'That’s so cool!',
  'Which bus goes downtown?',
  'I don’t have any money right now.',
]

function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]')
  } catch {
    return []
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
  } catch {
    /* storage unavailable */
  }
}

export default function Translate() {
  const [text, setText] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [source, setSource] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [available, setAvailable] = useState<boolean | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('./api/health')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setAvailable(!!d.translator))
      .catch(() => setAvailable(false))
  }, [])

  async function translate(input: string) {
    const q = input.trim()
    if (!q || loading) return
    setLoading(true)
    setError('')
    setCopied(false)
    try {
      const r = await fetch('./api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: q }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error ?? 'The translator had a problem. Please try again.')
      setResult(data as Result)
      setSource(q)
      speak((data as Result).translation)
      const next = [{ en: q, es: (data as Result).translation }, ...history.filter((h) => h.en !== q)].slice(0, 15)
      setHistory(next)
      saveHistory(next)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copy(t: string) {
    try {
      await navigator.clipboard.writeText(t)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="translator">
      <h1>Traductor</h1>
      <p className="muted">Type anything in English: a word, a sentence, a text you want to send. You get it back the way people say it in Mexico.</p>

      {available === false && (
        <div className="card notice">
          <p>
            <strong>The translator isn’t available on this copy of the site.</strong> It runs on the main site:{' '}
            <a href="https://spnish-spanking.up.railway.app/#/traductor">spnish-spanking.up.railway.app</a>. If you are already there, the site
            owner still needs to add the Anthropic API key on Railway.
          </p>
        </div>
      )}

      <form
        className="card translate-form"
        onSubmit={(e) => {
          e.preventDefault()
          translate(text)
        }}
      >
        <label htmlFor="tr-input" className="small-head">English</label>
        <textarea
          id="tr-input"
          lang="en"
          rows={3}
          maxLength={600}
          placeholder="e.g. Hey, want to hang out later?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              translate(text)
            }
          }}
        />
        <div className="translate-bar">
          <span className="muted count">{text.length}/600</span>
          <button className="btn btn-primary" type="submit" disabled={!text.trim() || loading || available === false}>
            {loading ? 'Traduciendo…' : 'Traducir 🇲🇽'}
          </button>
        </div>
      </form>

      {error && <p className="card error" role="alert">{error}</p>}

      {result && (
        <article className="card tr-result" aria-live="polite">
          <p className="muted tr-source">“{source}”</p>
          <div className="tr-main">
            <p className="tr-es" lang="es-MX">{result.translation}</p>
            <div className="tr-actions">
              <SpeakButton text={result.translation} />
              <SpeakButton text={result.translation} slow />
              <button type="button" className="speak" onClick={() => copy(result.translation)} aria-label="Copy the translation" title="Copy">
                {copied ? '✓' : '📋'}
              </button>
            </div>
          </div>

          {result.formal && result.formal !== result.translation && (
            <div className="tr-formal">
              <p className="small-head">Polite version (usted)</p>
              <div className="tr-main">
                <p lang="es-MX">{result.formal}</p>
                <SpeakButton text={result.formal} />
              </div>
            </div>
          )}

          {result.literal && (
            <p className="tr-literal">
              <span className="small-head">Word for word </span>
              {result.literal}
            </p>
          )}

          {result.notes.length > 0 && (
            <ul className="tr-notes">
              {result.notes.map((n) => (
                <li key={n}>🇲🇽 {n}</li>
              ))}
            </ul>
          )}

          {result.words.length > 0 && (
            <div>
              <p className="small-head">Palabras clave · tap to open in the dictionary</p>
              <ul className="word-chips">
                {result.words.map((w) => (
                  <li key={w.es}>
                    <Link className="word-chip tr-word" to={`/diccionario/${encodeURIComponent(w.es.replace(/^(el|la|los|las) /i, '').toLowerCase())}`}>
                      <span lang="es-MX">{w.es}</span> <span className="muted">{w.en}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      )}

      {!result && !loading && available !== false && (
        <section>
          <h2 className="small-head">Try one</h2>
          <ul className="word-chips">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  className="word-chip example-chip"
                  onClick={() => {
                    setText(ex)
                    translate(ex)
                  }}
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section className="tr-history">
          <h2 className="small-head">Recientes</h2>
          <ul>
            {history.map((h) => (
              <li key={h.en} className="tr-history-row">
                <SpeakButton text={h.es} />
                <button className="link-row" onClick={() => setText(h.en)}>
                  <span lang="es-MX" className="tr-h-es">{h.es}</span>
                  <span className="muted">{h.en}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="credits">Translations are written by Claude, an AI. They are usually natural, but double-check anything important.</p>
    </div>
  )
}
