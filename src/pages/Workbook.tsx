import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildWorkbook, checkWriting, SECTIONS, type WorkbookItem } from '../lib/workbook'
import { check } from '../lib/answer'
import { dayKey, GOAL_SECONDS, saveWorkbook, useProgress, type WorkbookState } from '../lib/progress'
import { playCorrect, playWrong } from '../lib/sounds'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'

const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡']
const EMPTY: WorkbookState = { solved: [], firstTry: [], missed: [], done: false }

export default function Workbook() {
  const today = dayKey()
  const p = useProgress()
  const items = useMemo(() => buildWorkbook(today), [today])
  const wb = p.days[today]?.wb ?? EMPTY
  const seconds = p.days[today]?.seconds ?? 0
  const solvedCount = wb.solved.length
  const dateLabel = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

  function record(index: number, right: boolean) {
    const cur = p.days[today]?.wb ?? EMPTY
    if (cur.solved.includes(index)) return
    if (right) {
      const solved = [...cur.solved, index]
      const firstTry = cur.missed.includes(index) ? cur.firstTry : [...cur.firstTry, index]
      const done = solved.length === items.length
      saveWorkbook(today, { ...cur, solved, firstTry, done }, done ? 20 : 0)
    } else if (!cur.missed.includes(index)) {
      saveWorkbook(today, { ...cur, missed: [...cur.missed, index] })
    }
  }

  const sections = (Object.keys(SECTIONS) as WorkbookItem['section'][]).map((key) => ({
    key,
    items: items.map((item, i) => ({ item, i })).filter((x) => x.item.section === key),
  }))
  const minutesLeft = Math.max(0, Math.ceil((GOAL_SECONDS - seconds) / 60))

  return (
    <div className="workbook">
      <header className="wb-head">
        <p className="eyebrow">Cuaderno del día</p>
        <h1>{dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1)}</h1>
        <p className="muted">Complete every exercise to finish today’s page. Wrong answers must be corrected, like a real workbook.</p>
        <div className="wb-progress">
          <div className="bar" role="progressbar" aria-valuenow={solvedCount} aria-valuemin={0} aria-valuemax={items.length}>
            <div className="bar-fill" style={{ width: `${(solvedCount / items.length) * 100}%` }} />
          </div>
          <span className="wb-count">
            {solvedCount}/{items.length}
          </span>
        </div>
      </header>

      {wb.done && (
        <div className="card wb-done">
          <p>
            <strong>📓 ¡Cuaderno terminado!</strong> {wb.firstTry.length}/{items.length} right on the first try. +20 ⭐
          </p>
          {seconds >= GOAL_SECONDS ? (
            <p>🔥 Today counts toward your streak.</p>
          ) : (
            <p>
              ⏱ Study {minutesLeft} more {minutesLeft === 1 ? 'minute' : 'minutes'} today to make it count toward your streak.
            </p>
          )}
          <Link className="btn" to="/diario">📅 Ver mi calendario</Link>
        </div>
      )}

      {sections.map(({ key, items: list }) => (
        <section key={key} className="card wb-section">
          <h2>{SECTIONS[key].title}</h2>
          <p className="muted wb-instructions">{SECTIONS[key].instructions}</p>
          <ol className="wb-items">
            {list.map(({ item, i }) => (
              <WorkbookRow key={`${today}-${i}`} number={i + 1} item={item} solved={wb.solved.includes(i)} onResult={(ok) => record(i, ok)} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function WorkbookRow({ number, item, solved, onResult }: { number: number; item: WorkbookItem; solved: boolean; onResult: (ok: boolean) => void }) {
  const [value, setValue] = useState('')
  const [tries, setTries] = useState(0)
  const [message, setMessage] = useState('')
  const [state, setState] = useState<'idle' | 'wrong' | 'accent'>('idle')

  function submit() {
    if (solved || !value.trim()) return
    if (item.section === 'write') {
      const r = checkWriting(value, item.mustUse!)
      if (r === 'ok') {
        playCorrect()
        setMessage('')
        onResult(true)
      } else {
        playWrong()
        setState('wrong')
        setMessage(r === 'short' ? 'Write at least 4 words.' : `Your sentence needs the word «${item.mustUse}».`)
        onResult(false)
      }
      return
    }
    const verdict = check(value, item.answers)
    if (verdict === 'wrong') {
      playWrong()
      const n = tries + 1
      setTries(n)
      setState('wrong')
      // After two tries, show the answer so the learner can copy it and move on.
      setMessage(n >= 2 ? `Respuesta: ${item.answers[0]}` : 'Inténtalo otra vez.')
      onResult(false)
      return
    }
    playCorrect()
    setState(verdict === 'accent' ? 'accent' : 'idle')
    setMessage(verdict === 'accent' ? `Watch the accents: ${item.answers[0]}` : '')
    if (item.audio) setTimeout(() => speak(item.audio!), 650)
    onResult(true)
  }

  return (
    <li className={`wb-item ${solved ? 'solved' : state === 'wrong' ? 'wrong' : ''}`}>
      <span className="wb-num" aria-hidden="true">{solved ? '✓' : number}</span>
      <div className="wb-body">
        <div className="wb-prompt">
          {item.audio ? (
            <span className="row">
              <SpeakButton text={item.audio} label="Escuchar la frase" />
              <SpeakButton text={item.audio} slow label="Escuchar despacio" />
            </span>
          ) : (
            <strong>{item.prompt}</strong>
          )}
          {item.detail && !item.audio && <span className="muted wb-detail">{item.detail}</span>}
          {item.audio && solved && <span className="muted wb-detail">{item.detail}</span>}
        </div>
        {solved ? (
          <p className="wb-answer" lang="es-MX">
            {value || (item.section === 'write' ? '✓' : item.answers[0])}
            {state === 'accent' && message && <span className="muted"> · {message}</span>}
          </p>
        ) : (
          <form
            className="wb-form"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            {item.section === 'write' ? (
              <textarea
                className="answer-input"
                lang="es-MX"
                rows={2}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-label={item.prompt}
                placeholder="Escribe tu frase…"
              />
            ) : (
              <input
                className="answer-input"
                lang="es-MX"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-label={item.audio ? 'Lo que oyes' : item.prompt}
                placeholder="Escribe aquí…"
              />
            )}
            <div className="wb-actions">
              <div className="accent-keys" aria-label="Special characters">
                {ACCENTS.map((a) => (
                  <button type="button" key={a} onClick={() => setValue((v) => v + a)}>
                    {a}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary" type="submit" disabled={!value.trim()}>
                Revisar
              </button>
            </div>
            {message && <p className="wb-message" role="status">{message}</p>}
          </form>
        )}
      </div>
    </li>
  )
}
