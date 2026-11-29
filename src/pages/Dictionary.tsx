import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allWords, findLesson } from '../data/course'
import { verbs } from '../data/verbs'
import { normalize } from '../lib/answer'
import { addToFlashcards, useProgress } from '../lib/progress'
import SpeakButton from '../components/SpeakButton'

export default function Dictionary() {
  const [q, setQ] = useState('')
  const p = useProgress()
  const results = useMemo(() => {
    const nq = normalize(q, false)
    if (!nq) return allWords
    return allWords
      .map((w) => {
        const es = normalize(w.es, false)
        const en = normalize([w.en, ...(w.alsoEn ?? [])].join(' | '), false)
        let score = 0
        if (es === nq || es.replace(/^(el|la|los|las) /, '') === nq) score = 100
        else if (es.startsWith(nq) || es.includes(' ' + nq)) score = 60
        else if (es.includes(nq)) score = 40
        else if (en.split(' | ').some((e) => e === nq || e.replace(/^(the|to|a) /, '') === nq)) score = 80
        else if (en.includes(nq)) score = 30
        return { w, score }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.w)
  }, [q])

  const verbMatch = verbs.find((v) => normalize(v.inf, false) === normalize(q, false))

  return (
    <div>
      <h1>Diccionario</h1>
      <p className="muted">Spanish ↔ English, with notes on how words are used in Mexico.</p>
      <input
        className="search"
        type="search"
        placeholder="Busca una palabra: taco, bus, ahorita…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
        aria-label="Search the dictionary"
      />
      {verbMatch && (
        <Link className="card verb-hint" to={`/conjugar/${verbMatch.inf}`}>
          🔁 <strong>{verbMatch.inf}</strong> is a verb. See all its conjugations →
        </Link>
      )}
      {results.length === 0 && (
        <div className="card">
          <p>
            No results for “{q}” yet. The dictionary grows with every lesson.
            {/(ar|er|ir)$/.test(q.trim()) && (
              <>
                {' '}Want to <Link to={`/conjugar/${q.trim().toLowerCase()}`}>conjugate “{q.trim()}”</Link>?
              </>
            )}
          </p>
        </div>
      )}
      <ul className="dict-list">
        {results.map((w) => {
          const lesson = findLesson(w.lessonId)
          const inDeck = !!p.cards[w.id]
          return (
            <li key={w.id} className="card dict-entry">
              <div className="dict-head">
                <span className="dict-es" lang="es-MX">{w.es}</span>
                <SpeakButton text={w.es} />
                {w.pos && <span className="pos">{w.pos}</span>}
              </div>
              <div className="dict-en">{[w.en, ...(w.alsoEn ?? [])].join(', ')}</div>
              {w.mx && <p className="mx-note">🇲🇽 {w.mx}</p>}
              {w.example && (
                <p className="example">
                  <span lang="es-MX">{w.example[0]}</span> <span className="muted">· {w.example[1]}</span>
                </p>
              )}
              <div className="dict-foot">
                {lesson && <Link to={`/leccion/${lesson.lesson.id}`}>Lección: {lesson.lesson.title}</Link>}
                <button className="link-btn" disabled={inDeck} onClick={() => addToFlashcards(w.id)}>
                  {inDeck ? '✓ En tus tarjetas' : '+ Añadir a tarjetas'}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
