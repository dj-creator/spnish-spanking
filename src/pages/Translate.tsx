import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SpeakButton from '../components/SpeakButton'
import { speak } from '../lib/speech'
import { freeTranslate } from '../lib/freeTranslate'
import { loadDictionary } from '../lib/dictionary'

/** Key words of a Spanish sentence, looked up in the site's own dictionary. */
async function keyWords(es: string): Promise<{ es: string; en: string }[]> {
  try {
    const d = await loadDictionary()
    const out: { es: string; en: string }[] = []
    const seen = new Set<string>()
    for (const token of es.toLowerCase().match(/[a-záéíóúüñ]+/g) ?? []) {
      const lemma = d.words[token] ? token : d.forms[token]
      const entry = lemma ? d.words[lemma] : undefined
      // Skip tiny everyday words (de, la, que…) so the list shows the words worth learning.
      if (!lemma || !entry || seen.has(lemma) || (entry.r < 60 && !entry.mx)) continue
      seen.add(lemma)
      out.push({ es: lemma, en: entry.s[0]?.d[0]?.[0]?.split(/[;(]/)[0].trim() ?? '' })
      if (out.length >= 6) break
    }
    return out
  } catch {
    return []
  }
}

type Result = {
  translation: string
  formal: string
  literal: string
  notes: string[]
  words: { es: string; en: string }[]
  engine: 'ai' | 'phrasebook' | 'machine'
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
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')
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

  // Arriving from the dictionary with ?q=…: translate it once we know which engine to use.
  useEffect(() => {
    const q = params.get('q')
    if (q && available !== null) {
      setParams({}, { replace: true })
      translate(q)
    }
  }, [available]) // eslint-disable-line react-hooks/exhaustive-deps

  async function translate(input: string) {
    const q = input.trim()
    if (!q || loading) return
    setLoading(true)
    setError('')
    setCopied(false)
    try {
      let data: Result
      if (available) {
        const r = await fetch('./api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: q }),
        })
        const body = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(body.error ?? 'The translator had a problem. Please try again.')
        data = { ...(body as Omit<Result, 'engine'>), engine: 'ai' }
      } else {
        const free = await freeTranslate(q)
        data = { translation: free.translation, formal: free.formal, literal: '', notes: free.notes, words: [], engine: free.source }
        data.words = await keyWords(free.translation)
      }
      setResult(data)
      setSource(q)
      speak(data.translation)
      const next = [{ en: q, es: data.translation }, ...history.filter((h) => h.en !== q)].slice(0, 15)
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
          <button className="btn btn-primary" type="submit" disabled={!text.trim() || loading}>
            {loading ? 'Traduciendo…' : 'Traducir 🇲🇽'}
          </button>
        </div>
      </form>

      {error && <p className="card error" role="alert">{error}</p>}

      {result && (
        <article className="card tr-result" aria-live="polite">
          <div className="tr-top">
            <p className="muted tr-source">“{source}”</p>
            <span className={`engine engine-${result.engine}`}>
              {result.engine === 'ai' ? 'AI translation' : result.engine === 'phrasebook' ? '🇲🇽 Phrasebook' : 'Free translation'}
            </span>
          </div>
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

      {!result && !loading && (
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
          <div className="section-head">
            <h2 className="small-head">Recientes</h2>
            <button
              className="link-btn danger"
              onClick={() => {
                setHistory([])
                saveHistory([])
              }}
            >
              Borrar todo
            </button>
          </div>
          <ul>
            {history.map((h) => (
              <li key={h.en} className="tr-history-row">
                <SpeakButton text={h.es} />
                <button className="link-row" onClick={() => setText(h.en)}>
                  <span lang="es-MX" className="tr-h-es">{h.es}</span>
                  <span className="muted">{h.en}</span>
                </button>
                <button
                  className="remove-btn"
                  onClick={() => {
                    const next = history.filter((x) => x.en !== h.en)
                    setHistory(next)
                    saveHistory(next)
                  }}
                  aria-label={`Borrar “${h.en}” de recientes`}
                  title="Borrar"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="credits">
        {available
          ? 'Translations are written by Claude, an AI. They are usually natural, but double-check anything important.'
          : 'Free translations: everyday phrases come from our Mexican phrasebook; everything else from MyMemory machine translation, adjusted to Mexican Spanish. Machine translation can be stiff or wrong, so double-check anything important.'}
      </p>
    </div>
  )
}
