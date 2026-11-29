import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { conjCourse, findUnit, type ConjUnit } from '../data/conjCourse'
import { conjugate, findVerb, persons } from '../data/verbs'
import { buildQuiz, buildWorksheet, PERSON_SHORT, tenseName, type QuizQ, type SheetItem } from '../lib/conjPractice'
import { markConjDay, unitComplete, updateConj, useProgress } from '../lib/progress'
import { playCorrect, playWrong } from '../lib/sounds'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'
import CheckInput from '../components/CheckInput'

/** Tabs shared by the conjugator and the course. */
export function ConjTabs() {
  return (
    <nav className="seg-tabs" aria-label="Conjugación">
      <NavLink to="/conjugar" end className="seg-tab">🔁 Conjugador</NavLink>
      <NavLink to="/conjugar/curso" className="seg-tab">🎓 Curso</NavLink>
      <NavLink to="/conjugar/repaso" className="seg-tab">🎯 Repaso</NavLink>
    </nav>
  )
}

/* ---------------- Course overview ---------------- */

export function ConjCourseHome() {
  const p = useProgress()
  const done = conjCourse.filter((u) => unitComplete(p.conj?.[u.id])).length
  const next = conjCourse.find((u) => !unitComplete(p.conj?.[u.id]))
  return (
    <div className="conj-course">
      <ConjTabs />
      <header className="course-head">
        <h1>Curso de conjugación</h1>
        <p className="muted">
          Every tense, explained in English with Mexican usage. Each unit has a lesson, a worksheet and a quiz. Score 80% on the quiz to complete the unit.
        </p>
        <div className="wb-progress">
          <div className="bar" aria-hidden="true">
            <div className="bar-fill" style={{ width: `${(done / conjCourse.length) * 100}%` }} />
          </div>
          <span className="wb-count">
            {done}/{conjCourse.length}
          </span>
        </div>
        {next && (
          <Link className="btn btn-primary" to={`/conjugar/curso/${next.id}`}>
            {done ? 'Continuar' : 'Empezar'}: {next.title}
          </Link>
        )}
      </header>

      <ol className="unit-list">
        {conjCourse.map((u, i) => {
          const up = p.conj?.[u.id]
          const complete = unitComplete(up)
          return (
            <li key={u.id}>
              <Link to={`/conjugar/curso/${u.id}`} className={`unit-row ${complete ? 'complete' : ''} ${next?.id === u.id ? 'next' : ''}`}>
                <span className="unit-num" aria-hidden="true">{complete ? '✓' : i + 1}</span>
                <span className="unit-text">
                  <strong>
                    {u.emoji} {u.title}
                  </strong>
                  <span className="muted">{u.en}</span>
                </span>
                <span className="unit-steps" aria-label="Progress">
                  <span className={up?.read ? 'on' : ''} title="Lección">📖</span>
                  <span className={up?.sheet ? 'on' : ''} title="Hoja de trabajo">📝</span>
                  <span className={complete ? 'on' : ''} title="Quiz">🎯{up?.quizBest !== undefined ? ` ${up.quizBest}%` : ''}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---------------- One unit ---------------- */

export function ConjUnitPage() {
  const { unit: unitId = '', view = 'leccion' } = useParams()
  const unit = findUnit(unitId)
  const p = useProgress()
  if (!unit) {
    return (
      <div className="card">
        <p>Unit not found.</p>
        <Link to="/conjugar/curso" className="btn">Volver al curso</Link>
      </div>
    )
  }
  const index = conjCourse.indexOf(unit)
  const nextUnit = conjCourse[index + 1]
  const up = p.conj?.[unit.id]
  const base = `/conjugar/curso/${unit.id}`

  return (
    <div className="conj-unit">
      <Link to="/conjugar/curso" className="back-link">← Curso</Link>
      <header className="cu-head">
        <p className="eyebrow">Unidad {index + 1} de {conjCourse.length}</p>
        <h1>
          {unit.emoji} {unit.title}
        </h1>
        <p className="muted unit-en">{unit.en}</p>
      </header>
      <nav className="seg-tabs" aria-label="Unidad">
        <NavLink to={base} end className="seg-tab">📖 Lección{up?.read ? ' ✓' : ''}</NavLink>
        <NavLink to={`${base}/hoja`} className="seg-tab">📝 Hoja{up?.sheet ? ' ✓' : ''}</NavLink>
        <NavLink to={`${base}/quiz`} className="seg-tab">🎯 Quiz{up?.quizBest !== undefined ? ` ${up.quizBest}%` : ''}</NavLink>
      </nav>

      {view === 'hoja' ? (
        <Worksheet key={`sheet-${unit.id}`} unit={unit} />
      ) : view === 'quiz' ? (
        <ConjQuiz key={`quiz-${unit.id}`} units={[unit]} onFinish={(pct) => updateConj(unit.id, { quizBest: pct }, Math.round(pct / 10))} nextUnit={nextUnit} />
      ) : (
        <Lesson unit={unit} />
      )}
    </div>
  )
}

function Lesson({ unit }: { unit: ConjUnit }) {
  const p = useProgress()
  const read = !!p.conj?.[unit.id]?.read
  return (
    <article className="conj-lesson">
      <section className="card">
        <h2>What it is</h2>
        {unit.what.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </section>

      <section className="card">
        <h2>How to form it</h2>
        <ol className="how-list">
          {unit.how.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </section>

      <section className="model-tables">
        {unit.models.map((m) => {
          const v = findVerb(m)!
          return unit.tenses.map((t) => (
            <div key={`${m}-${t}`} className="card model-table">
              <h3>
                <span lang="es-MX">{m}</span> <small className="muted">{v.en} · {tenseName(t).name}</small>
              </h3>
              <table>
                <tbody>
                  {persons.map((person, i) => (
                    <tr key={person}>
                      <th scope="row">{person}</th>
                      <td lang="es-MX">
                        {t === 'subjuntivo' && <span className="muted">que </span>}
                        {conjugate(v, t)[i]}
                      </td>
                      <td className="td-speak">
                        <SpeakButton text={`${person.split(' /')[0]} ${conjugate(v, t)[i]}`} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        })}
      </section>

      <section className="card">
        <h2>Examples</h2>
        <ul className="example-list">
          {unit.examples.map(([es, en]) => (
            <li key={es}>
              <SpeakButton text={es} />
              <div>
                <p className="ex-es" lang="es-MX">{es}</p>
                <p className="ex-en">{en}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mexico-card">
        <h2>🇲🇽 In Mexico</h2>
        <ul>
          {unit.mexico.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="card watch-card">
        <h2>⚠️ Watch out</h2>
        <ul>
          {unit.watch.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <div className="lesson-next">
        {!read ? (
          <button className="btn btn-primary btn-big" onClick={() => updateConj(unit.id, { read: true }, 2)}>
            ✓ Lección leída
          </button>
        ) : (
          <Link className="btn btn-primary btn-big" to={`/conjugar/curso/${unit.id}/hoja`}>
            📝 Hacer la hoja de trabajo →
          </Link>
        )}
      </div>
    </article>
  )
}

function Worksheet({ unit }: { unit: ConjUnit }) {
  const [round, setRound] = useState(0)
  const items = useMemo(() => buildWorksheet(unit), [unit, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [solved, setSolved] = useState<Set<string>>(new Set())
  const [firstTry, setFirstTry] = useState(0)
  const totalBlanks = items.reduce((n, it) => n + (it.kind === 'table' ? 5 : 1), 0)
  const done = solved.size === totalBlanks

  function mark(key: string, first: boolean) {
    setSolved((s) => new Set(s).add(key))
    if (first) setFirstTry((n) => n + 1)
  }

  // Record the finished worksheet once.
  useEffect(() => {
    if (done) updateConj(unit.id, { sheet: true }, 5)
  }, [done, unit.id])

  const table = items[0] as Extract<SheetItem, { kind: 'table' }>
  const forms = items.filter((i) => i.kind === 'form') as Extract<SheetItem, { kind: 'form' }>[]
  const sentences = items.filter((i) => i.kind === 'sentence') as Extract<SheetItem, { kind: 'sentence' }>[]

  return (
    <div className="conj-sheet" key={round}>
      <div className="wb-progress">
        <div className="bar" aria-hidden="true">
          <div className="bar-fill" style={{ width: `${(solved.size / totalBlanks) * 100}%` }} />
        </div>
        <span className="wb-count">
          {solved.size}/{totalBlanks}
        </span>
      </div>

      {done && (
        <div className="card wb-done">
          <p>
            <strong>📝 ¡Hoja terminada!</strong> {firstTry}/{totalBlanks} right on the first try. +5 ⭐
          </p>
          <p>🔁 Today’s conjugation is done for your streak.</p>
          <div className="row">
            <Link className="btn btn-primary" to={`/conjugar/curso/${unit.id}/quiz`}>🎯 Tomar el quiz →</Link>
            <button
              className="btn"
              onClick={() => {
                setSolved(new Set())
                setFirstTry(0)
                setRound((r) => r + 1)
              }}
            >
              Otra hoja
            </button>
          </div>
        </div>
      )}

      <section className="card wb-section">
        <h2>A · Completa la tabla</h2>
        <p className="muted wb-instructions">
          Conjugate <strong lang="es-MX">{table.verb}</strong> ({findVerb(table.verb)?.en}) in the <strong>{tenseName(table.tense).name}</strong>.
        </p>
        <table className="sheet-table">
          <tbody>
            {persons.map((person, i) => (
              <tr key={person}>
                <th scope="row">{person}</th>
                <td>
                  <CheckInput compact answers={[table.answers[i], `${PERSON_SHORT[i]} ${table.answers[i]}`]} label={`${table.verb}, ${person}`} onSolved={(f) => mark(`t${i}`, f)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card wb-section">
        <h2>B · Conjuga</h2>
        <p className="muted wb-instructions">Write the verb form.</p>
        <ol className="wb-items">
          {forms.map((f, i) => (
            <li key={i} className="wb-item">
              <span className="wb-num" aria-hidden="true">{i + 1}</span>
              <div className="wb-body">
                <div className="wb-prompt">
                  <strong lang="es-MX">
                    {f.verb} → {PERSON_SHORT[f.person]}
                  </strong>
                  <span className="muted wb-detail">
                    {tenseName(f.tense).name} · {findVerb(f.verb)?.en}
                  </span>
                </div>
                <CheckInput answers={[f.answer, `${PERSON_SHORT[f.person]} ${f.answer}`]} label={`${f.verb}, ${PERSON_SHORT[f.person]}`} onSolved={(x) => mark(`f${i}`, x)} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card wb-section">
        <h2>C · Completa la frase</h2>
        <p className="muted wb-instructions">Fill in the blank with the right form.</p>
        <ol className="wb-items">
          {sentences.map((s, i) => (
            <li key={i} className="wb-item">
              <span className="wb-num" aria-hidden="true">{i + 1}</span>
              <div className="wb-body">
                <p className="quiz-line sheet-sentence" lang="es-MX">
                  {s.before}
                  <span className="blank">_____</span>
                  {s.after}
                </p>
                <span className="muted wb-detail">{tenseName(s.tense).name}</span>
                <CheckInput answers={[s.answer]} label={`Frase ${i + 1}`} onSolved={(x) => mark(`s${i}`, x)} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

/* ---------------- Quiz (unit or mixed review) ---------------- */

export function ConjQuiz({ units, onFinish, nextUnit }: { units: ConjUnit[]; onFinish?: (pct: number) => void; nextUnit?: ConjUnit }) {
  const [round, setRound] = useState(0)
  const questions = useMemo(() => buildQuiz(units, 10), [units, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [right, setRight] = useState(0)
  const [done, setDone] = useState(false)

  if (done) {
    const pct = Math.round((right / questions.length) * 100)
    const pass = pct >= 80
    return (
      <section className="card quiz quiz-done" aria-live="polite">
        <div className="finish-emoji" aria-hidden="true">{pass ? '🏆' : '💪'}</div>
        <h2>
          {right} / {questions.length} · {pct}%
        </h2>
        <p>{pass ? (units.length === 1 ? '¡Unidad completa! ¡Qué padre!' : '¡Excelente repaso!') : 'You need 80% to pass. Review the lesson and try again.'}</p>
        <p className="muted">{pass ? '🔁 Today’s conjugation is done for your streak.' : 'Score 80% to count today’s conjugation toward your streak.'}</p>
        <div className="row center-row">
          <button
            className="btn"
            onClick={() => {
              setI(0)
              setChosen(null)
              setRight(0)
              setDone(false)
              setRound((r) => r + 1)
            }}
          >
            Otra vez
          </button>
          {pass && nextUnit && (
            <Link className="btn btn-primary" to={`/conjugar/curso/${nextUnit.id}`}>
              Siguiente unidad →
            </Link>
          )}
        </div>
      </section>
    )
  }

  const q: QuizQ = questions[i]
  const correct = chosen !== null && chosen === q.answer

  function choose(o: string) {
    if (chosen !== null) return
    setChosen(o)
    const ok = o === q.answer
    if (ok) setRight((r) => r + 1)
    const wait = ok ? playCorrect() : playWrong()
    if (q.kind !== 'which') setTimeout(() => speak(q.kind === 'sentence' ? `${q.before}${q.answer}${q.after.replace(/\s*\([^)]*\)/, '')}` : q.answer), wait + 50)
  }

  function next() {
    if (i + 1 >= questions.length) {
      onFinish?.(Math.round((right / questions.length) * 100))
      setDone(true)
    } else {
      setI(i + 1)
      setChosen(null)
    }
  }

  return (
    <section className="card quiz" aria-label="Quiz">
      <div className="quiz-top">
        <span className="muted">
          Pregunta {i + 1} de {questions.length}
        </span>
      </div>
      <div className="bar" aria-hidden="true">
        <div className="bar-fill" style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      {q.kind === 'form' && (
        <>
          <p className="eyebrow">Elige la forma correcta</p>
          <h2 lang="es-MX" className="quiz-prompt">{q.prompt}</h2>
          <p className="muted quiz-context">{q.detail}</p>
        </>
      )}
      {q.kind === 'sentence' && (
        <>
          <p className="eyebrow">Completa la frase · {q.detail}</p>
          <p className="quiz-line" lang="es-MX">
            {q.before}
            <span className={`blank ${chosen ? (correct ? 'ok' : 'bad') : ''}`}>{chosen ? q.answer : '_____'}</span>
            {q.after}
          </p>
        </>
      )}
      {q.kind === 'which' && (
        <>
          <p className="eyebrow">¿Qué tiempo es?</p>
          <div className="prompt-row">
            <h2 lang="es-MX" className="quiz-prompt">{q.form}</h2>
            <SpeakButton text={q.form} />
          </div>
          <p className="muted quiz-context">from {q.verb}</p>
        </>
      )}
      <div className="options">
        {q.options.map((o) => (
          <button
            key={o}
            className={`option ${chosen ? (o === q.answer ? 'right' : o === chosen ? 'wrong' : '') : ''}`}
            disabled={chosen !== null}
            lang={q.kind === 'which' ? 'en' : 'es-MX'}
            onClick={() => choose(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div className={`quiz-feedback ${correct ? 'correct' : 'wrong'}`}>
          <strong>{correct ? '¡Muy bien!' : 'Casi.'}</strong>
          {!correct && (
            <span>
              {' '}
              The answer is <em>{q.answer}</em>.
            </span>
          )}
          <button className="btn btn-primary" onClick={next} autoFocus>
            {i + 1 >= questions.length ? 'Ver resultado' : 'Siguiente'}
          </button>
        </div>
      )}
    </section>
  )
}

/* ---------------- Mixed review ---------------- */

export function ConjReview() {
  const p = useProgress()
  const studied = conjCourse.filter((u) => p.conj?.[u.id]?.read || p.conj?.[u.id]?.quizBest !== undefined)
  const [scope, setScope] = useState<'studied' | 'all'>(studied.length >= 2 ? 'studied' : 'all')
  const units = scope === 'studied' && studied.length ? studied : conjCourse
  return (
    <div className="conj-course">
      <ConjTabs />
      <h1>Repaso mixto</h1>
      <p className="muted">A 10-question quiz mixing tenses, the best way to test whether you can tell them apart.</p>
      <div className="seg-tabs small" role="radiogroup" aria-label="Which tenses">
        <button className={`seg-tab ${scope === 'studied' ? 'active' : ''}`} disabled={!studied.length} onClick={() => setScope('studied')} role="radio" aria-checked={scope === 'studied'}>
          Lo que he estudiado ({studied.length})
        </button>
        <button className={`seg-tab ${scope === 'all' ? 'active' : ''}`} onClick={() => setScope('all')} role="radio" aria-checked={scope === 'all'}>
          Todos los tiempos
        </button>
      </div>
      <ConjQuiz key={scope + units.length} units={units} onFinish={(pct) => pct >= 80 && markConjDay()} />
    </div>
  )
}
