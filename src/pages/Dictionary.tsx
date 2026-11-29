import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { allWords, findLesson, wordId } from '../data/course'
import { findVerb } from '../data/verbs'
import { loadDictionary, matchesWord, search, type DictData, type Hit } from '../lib/dictionary'
import { pronounce } from '../lib/pronounce'
import { addToFlashcards, clearRecent, rememberSearch, removeRecent, useProgress } from '../lib/progress'
import SpeakButton from '../components/SpeakButton'

const STARTERS = ['ahorita', 'camión', 'platicar', 'chido', 'chamba', 'padre', 'güey', 'mande', 'lana', 'antojito']

function stripArticle(s: string) {
  return s.replace(/^(el|la|los|las) /, '').replace(/[¿?¡!]/g, '')
}

export default function Dictionary() {
  const { word: param } = useParams()
  const navigate = useNavigate()
  const [q, setQ] = useState(param ?? '')
  const [dict, setDict] = useState<DictData | null>(null)
  const [error, setError] = useState('')
  const p = useProgress()

  useEffect(() => {
    loadDictionary()
      .then(setDict)
      .catch(() => setError('The dictionary could not load. Check your connection and refresh the page.'))
  }, [])

  useEffect(() => {
    setQ(param ?? '')
  }, [param])

  // Two or more words with no exact entry (or four or more words) is a sentence: send it to the translator.
  const wordCount = q.trim().split(/\s+/).filter(Boolean).length
  const hits: Hit[] = useMemo(() => (dict && q.trim() ? search(dict, q) : []), [dict, q])
  // Show the word from the address when the box still holds it; otherwise the best live match.
  const selected: Hit | undefined =
    dict && param && q === param && dict.words[param] ? hits.find((h) => h.word === param) ?? { word: param, how: 'exact' } : hits[0]

  useEffect(() => {
    if (selected && param) rememberSearch(selected.word)
  }, [selected?.word, param]) // eslint-disable-line react-hooks/exhaustive-deps

  const isSentence = !!q.trim() && (wordCount >= 4 || (wordCount >= 2 && !!dict && !hits.some((h) => h.how === 'exact')))

  function go(word: string) {
    navigate(`/diccionario/${encodeURIComponent(word)}`)
  }

  return (
    <div className="dictionary">
      <h1>Diccionario</h1>
      <form
        className="dict-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (hits[0]) go(hits[0].word)
        }}
      >
        <input
          className="search"
          type="search"
          id="dict-q"
          placeholder="Busca en español o inglés: camión, to eat, ahorita…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus={!param}
          autoComplete="off"
          aria-label="Search the dictionary in Spanish or English"
        />
        <button className="btn btn-primary" type="submit" disabled={!hits.length}>Buscar</button>
      </form>

      {error && <p className="card error">{error}</p>}
      {!dict && !error && <p className="muted">Cargando el diccionario (14,000 palabras)…</p>}

      {dict && !q.trim() && (
        <div className="dict-start">
          {p.recent.length > 0 && (
            <section>
              <div className="section-head">
                <h2 className="small-head">Búsquedas recientes</h2>
                <button className="link-btn danger" onClick={clearRecent}>Borrar todo</button>
              </div>
              <WordChips words={p.recent} onPick={go} onRemove={removeRecent} />
            </section>
          )}
          <section>
            <h2 className="small-head">Palabras mexicanas para empezar</h2>
            <WordChips words={STARTERS.filter((w) => dict.words[w])} onPick={go} />
          </section>
        </div>
      )}

      {isSentence && (
        <Link className="card to-translator" to={`/traductor?q=${encodeURIComponent(q.trim())}`}>
          <span>
            💬 This looks like a sentence. <strong>Translate it into Mexican Spanish</strong>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      {dict && q.trim() && hits.length === 0 && !isSentence && (
        <div className="card">
          <p>No encontramos “{q}”. Check the spelling, or try the English word.</p>
          {/(ar|er|ir)$/.test(q.trim()) && (
            <p>
              Is it a verb? <Link to={`/conjugar/${q.trim().toLowerCase()}`}>Conjugate “{q.trim()}”</Link>.
            </p>
          )}
        </div>
      )}

      {dict && selected && <Entry dict={dict} hit={selected} />}

      {dict && hits.length > 1 && (
        <section>
          <h2 className="small-head">Otros resultados</h2>
          <ul className="other-hits">
            {hits
              .filter((h) => h.word !== selected?.word)
              .map((h) => (
                <li key={h.word}>
                  <button className="other-hit" onClick={() => go(h.word)}>
                    <span lang="es-MX" className="other-es">{h.word}</span>
                    <span className="other-en">{dict.words[h.word].s[0]?.d[0]?.[0]}</span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}

      <p className="credits">
        Definitions from <a href="https://en.wiktionary.org" target="_blank" rel="noreferrer">Wiktionary</a> (CC BY-SA), example sentences from{' '}
        <a href="https://tatoeba.org" target="_blank" rel="noreferrer">Tatoeba</a> (CC BY 2.0 FR), compiled by{' '}
        <a href="https://github.com/doozan/spanish_data" target="_blank" rel="noreferrer">doozan/spanish_data</a>.
      </p>
    </div>
  )
}

function WordChips({ words, onPick, onRemove }: { words: string[]; onPick: (w: string) => void; onRemove?: (w: string) => void }) {
  return (
    <ul className="word-chips">
      {words.map((w) => (
        <li key={w} className={onRemove ? 'chip-with-remove' : undefined}>
          <button className="word-chip" lang="es-MX" onClick={() => onPick(w)}>
            {w}
          </button>
          {onRemove && (
            <button className="chip-remove" onClick={() => onRemove(w)} aria-label={`Borrar ${w} de recientes`} title="Borrar">
              ✕
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

function Entry({ dict, hit }: { dict: DictData; hit: Hit }) {
  const p = useProgress()
  const entry = dict.words[hit.word]
  const word = hit.word
  const pron = useMemo(() => pronounce(word), [word])
  const courseWord = allWords.find((w) => stripArticle(w.es) === word)
  const verb = entry.s.some((s) => s.p === 'verb') ? findVerb(word) ?? (/(ar|er|ir)$/.test(word) ? { inf: word } : null) : null
  const article = entry.s[0]?.g?.startsWith('f') ? 'la' : entry.s[0]?.g?.startsWith('m') ? 'el' : null
  const id = courseWord?.id ?? wordId({ es: word, en: '' })
  const inDeck = !!p.cards[id]
  const firstMeaning = entry.s[0]?.d[0]?.[0] ?? ''
  const lesson = courseWord ? findLesson(courseWord.lessonId) : undefined

  return (
    <article className="entry card" aria-labelledby="entry-word">
      {hit.how === 'form' && hit.via && (
        <p className="form-note">
          <strong lang="es-MX">{hit.via}</strong> is a form of <strong lang="es-MX">{word}</strong>
        </p>
      )}

      <header className="entry-head">
        <div className="entry-title">
          {article && <span className="article">{article}</span>}
          <h2 id="entry-word" lang="es-MX">{word}</h2>
          {entry.mx && <span className="mx-badge" title="Has a meaning used in Mexico">🇲🇽 México</span>}
        </div>
        <div className="entry-audio">
          <SpeakButton text={word} label={`Escuchar ${word}`} />
          <SpeakButton text={word} slow label={`Escuchar ${word} despacio`} />
        </div>
      </header>

      <section className="pron" aria-label="Pronunciation">
        <h3 className="small-head">Pronunciación</h3>
        <div className="syllables" aria-label={`Syllables: ${pron.syllables.join(', ')}`}>
          {pron.syllables.map((s, i) => (
            <span key={i} className={`syl ${i === pron.stress ? 'stressed' : ''}`}>
              {s}
            </span>
          ))}
        </div>
        <p className="say-it">
          Say it like: <strong>{pron.respelling.join('-')}</strong>
          {pron.syllables.length > 1 && <span className="muted"> · stress the highlighted syllable</span>}
        </p>
        {pron.tips.length > 0 && (
          <ul className="tips">
            {pron.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="meanings" aria-label="Meanings">
        <h3 className="small-head">Significados</h3>
        {entry.s.map((s, si) => (
          <div key={si} className="sense">
            <p className="pos-line">
              <span className="pos">{s.p}</span>
              {s.g && <span className="muted"> {s.g.startsWith('f') ? 'feminine' : s.g.startsWith('m') ? 'masculine' : s.g}</span>}
            </p>
            <ol>
              {s.d.map(([text, tags], gi) => (
                <li key={gi}>
                  {text}
                  {tags && (
                    <span className="tags">
                      {tags.split(', ').slice(0, 3).map((t) => (
                        <span key={t} className={`tag ${t.includes('Mexico') ? 'tag-mx' : ''}`}>
                          {t.includes('Mexico') ? '🇲🇽 Mexico' : t}
                        </span>
                      ))}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
        {courseWord?.mx && <p className="mx-note">🇲🇽 {courseWord.mx}</p>}
      </section>

      <section className="examples" aria-label="Example sentences">
        <h3 className="small-head">En una frase</h3>
        {(courseWord?.example || entry.x?.length) ? (
          <ul>
            {courseWord?.example && <ExampleRow dict={dict} word={word} es={courseWord.example[0]} en={courseWord.example[1]} />}
            {(entry.x ?? []).map((i) => {
              const [es, en] = dict.sentences[i]
              return <ExampleRow key={i} dict={dict} word={word} es={es} en={en} />
            })}
          </ul>
        ) : (
          <p className="muted">No example sentence yet for this word.</p>
        )}
      </section>

      <footer className="entry-actions">
        <button
          className="btn"
          disabled={inDeck}
          onClick={() => addToFlashcards(id, courseWord ? undefined : { es: word, en: firstMeaning })}
        >
          {inDeck ? '✓ En tus tarjetas' : '+ Añadir a tarjetas'}
        </button>
        {verb && (
          <Link className="btn" to={`/conjugar/${word}`}>
            🔁 Conjugar
          </Link>
        )}
        {lesson && (
          <Link className="btn" to={`/leccion/${lesson.lesson.id}`}>
            {lesson.lesson.emoji} Lección: {lesson.lesson.title}
          </Link>
        )}
      </footer>
    </article>
  )
}

function ExampleRow({ dict, word, es, en }: { dict: DictData; word: string; es: string; en: string }) {
  const parts = es.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/)
  return (
    <li className="example-row">
      <SpeakButton text={es} label={`Escuchar: ${es}`} />
      <div>
        <p className="ex-es" lang="es-MX">
          {parts.map((part, i) => (matchesWord(dict, part, word) ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>))}
        </p>
        <p className="ex-en">{en}</p>
      </div>
    </li>
  )
}
