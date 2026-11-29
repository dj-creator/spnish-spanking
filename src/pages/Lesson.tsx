import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { findLesson, wordId } from '../data/course'
import { buildLesson, type Exercise } from '../lib/exercises'
import { check, normalize, type Verdict } from '../lib/answer'
import { completeLesson } from '../lib/progress'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'
import AutoSpeak from '../components/AutoSpeak'
import { playCorrect, playWrong } from '../lib/sounds'

type Feedback = { verdict: Verdict; correct: string } | null

const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡']

export default function LessonPage() {
  const { id = '' } = useParams()
  const found = findLesson(id)
  const navigate = useNavigate()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initial = useMemo(() => (found ? buildLesson(found.lesson) : []), [id])
  const [queue, setQueue] = useState<Exercise[]>(initial)
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [mistakes, setMistakes] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)

  if (!found) {
    return (
      <div className="card">
        <p>No encontramos esa lección.</p>
        <Link to="/" className="btn">Volver</Link>
      </div>
    )
  }
  const { lesson, unit } = found

  if (!started) {
    return (
      <div className="card lesson-intro" style={{ ['--unit' as string]: unit.color }}>
        <div className="lesson-intro-emoji" aria-hidden="true">{lesson.emoji}</div>
        <p className="eyebrow">{unit.title}</p>
        <h1>{lesson.title}</h1>
        <p className="intro-text">{lesson.intro}</p>
        <ul className="chip-row">
          {lesson.words.map((w) => (
            <li key={w.es} className="chip-static">{w.es}</li>
          ))}
        </ul>
        <button className="btn btn-primary btn-big" onClick={() => setStarted(true)}>
          ¡Vámonos!
        </button>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="card finish">
        <div className="finish-emoji" aria-hidden="true">🎉</div>
        <h1>¡Qué padre!</h1>
        <p>
          You finished <strong>{lesson.title}</strong> with {mistakes === 0 ? 'no mistakes. ¡Perfecto!' : `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'}.`}
        </p>
        <p className="muted">The words from this lesson were added to your flashcards (Repasar).</p>
        <div className="row">
          <Link to="/" className="btn btn-primary">Siguiente lección</Link>
          <Link to="/repasar" className="btn">Repasar</Link>
        </div>
      </div>
    )
  }

  const ex = queue[index]
  const progress = Math.round((index / queue.length) * 100)

  function grade(verdict: Verdict, correct: string) {
    setFeedback({ verdict, correct })
    if (verdict === 'wrong') playWrong()
    else playCorrect()
    if (verdict === 'wrong') {
      setMistakes((m) => m + 1)
      // Practice it again at the end of the lesson.
      setQueue((q) => [...q, ex])
    }
  }

  function next() {
    setFeedback(null)
    if (index + 1 >= queue.length) {
      completeLesson(lesson.id, lesson.words.map(wordId), 10 + Math.max(0, 5 - mistakes))
      setFinished(true)
    } else {
      setIndex(index + 1)
    }
  }

  return (
    <div className="player" style={{ ['--unit' as string]: unit.color }}>
      <div className="player-top">
        <button className="icon-btn" onClick={() => navigate('/')} aria-label="Salir de la lección">✕</button>
        <div className="bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="card exercise" key={index}>
        <ExerciseView ex={ex} feedback={feedback} onGrade={grade} onNext={next} />
      </div>

      {feedback && (
        <div className={`feedback ${feedback.verdict}`} role="status">
          <div>
            <strong>
              {feedback.verdict === 'correct' ? '¡Muy bien!' : feedback.verdict === 'accent' ? '¡Casi! Watch the accents:' : 'Respuesta correcta:'}
            </strong>
            {feedback.verdict !== 'correct' && <div className="feedback-answer">{feedback.correct}</div>}
          </div>
          <button className="btn btn-primary" onClick={next} autoFocus>
            Continuar
          </button>
        </div>
      )}
    </div>
  )
}

function ExerciseView({
  ex,
  feedback,
  onGrade,
  onNext,
}: {
  ex: Exercise
  feedback: Feedback
  onGrade: (v: Verdict, correct: string) => void
  onNext: () => void
}) {
  switch (ex.kind) {
    case 'teach':
      return (
        <div className="teach">
          <p className="eyebrow">Palabra nueva</p>
          <div className="teach-word">
            <h2 lang="es-MX">{ex.word.es}</h2>
            <SpeakButton text={ex.word.es} />
            <SpeakButton text={ex.word.es} slow />
          </div>
          <p className="teach-en">{ex.word.en}</p>
          {ex.word.mx && <p className="mx-note">🇲🇽 {ex.word.mx}</p>}
          {ex.word.example && (
            <p className="example">
              <span lang="es-MX">{ex.word.example[0]}</span> <span className="muted">· {ex.word.example[1]}</span>
            </p>
          )}
          <AutoSpeak text={ex.word.es} />
          <button className="btn btn-primary" onClick={onNext}>
            Entendido
          </button>
        </div>
      )
    case 'pickEn':
    case 'pickEs':
      return <Pick ex={ex} feedback={feedback} onGrade={onGrade} />
    case 'type':
      return (
        <TypeAnswer
          title="Escribe en español"
          prompt={<h2>{ex.prompt}</h2>}
          answers={ex.answers}
          shown={ex.hintEs}
          feedback={feedback}
          onGrade={onGrade}
        />
      )
    case 'listen':
      return (
        <TypeAnswer
          title="Escucha y escribe"
          prompt={
            <div className="listen">
              <AutoSpeak text={ex.audio} />
              <SpeakButton text={ex.audio} />
              <SpeakButton text={ex.audio} slow />
            </div>
          }
          answers={ex.answers}
          shown={`${ex.audio}  (${ex.meaning})`}
          feedback={feedback}
          onGrade={onGrade}
        />
      )
    case 'build':
      return <Build ex={ex} feedback={feedback} onGrade={onGrade} />
  }
}

function Pick({
  ex,
  feedback,
  onGrade,
}: {
  ex: Extract<Exercise, { kind: 'pickEn' | 'pickEs' }>
  feedback: Feedback
  onGrade: (v: Verdict, correct: string) => void
}) {
  const [chosen, setChosen] = useState<string | null>(null)
  const toEnglish = ex.kind === 'pickEn'
  return (
    <div>
      <p className="eyebrow">{toEnglish ? '¿Qué significa?' : 'Elige la palabra en español'}</p>
      <div className="prompt-row">
        <h2 lang={toEnglish ? 'es-MX' : 'en'}>{toEnglish ? ex.word.es : ex.word.en}</h2>
        {toEnglish && <SpeakButton text={ex.word.es} />}
      </div>
      <div className="options">
        {ex.options.map((o) => {
          const state = feedback ? (o === ex.answer ? 'right' : o === chosen ? 'wrong' : '') : chosen === o ? 'chosen' : ''
          return (
            <button
              key={o}
              className={`option ${state}`}
              disabled={!!feedback}
              lang={toEnglish ? 'en' : 'es-MX'}
              onClick={() => {
                setChosen(o)
                // Let the answer sound finish before the word is spoken.
                if (!toEnglish) setTimeout(() => speak(o), 650)
                onGrade(o === ex.answer ? 'correct' : 'wrong', ex.answer)
              }}
            >
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TypeAnswer({
  title,
  prompt,
  answers,
  shown,
  feedback,
  onGrade,
}: {
  title: string
  prompt: React.ReactNode
  answers: string[]
  shown: string
  feedback: Feedback
  onGrade: (v: Verdict, correct: string) => void
}) {
  const [value, setValue] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (feedback || !value.trim()) return
        onGrade(check(value, answers), shown)
      }}
    >
      <p className="eyebrow">{title}</p>
      <div className="prompt-row">{prompt}</div>
      <input
        className="answer-input"
        lang="es-MX"
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value}
        disabled={!!feedback}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Escribe aquí…"
      />
      <div className="accent-keys" aria-label="Special characters">
        {ACCENTS.map((a) => (
          <button type="button" key={a} disabled={!!feedback} onClick={() => setValue((v) => v + a)}>
            {a}
          </button>
        ))}
      </div>
      {!feedback && (
        <button className="btn btn-primary btn-check" type="submit" disabled={!value.trim()}>
          Comprobar
        </button>
      )}
    </form>
  )
}

function Build({
  ex,
  feedback,
  onGrade,
}: {
  ex: Extract<Exercise, { kind: 'build' }>
  feedback: Feedback
  onGrade: (v: Verdict, correct: string) => void
}) {
  const [picked, setPicked] = useState<number[]>([])
  const sentence = picked.map((i) => ex.chips[i]).join(' ')
  return (
    <div>
      <p className="eyebrow">Arma la frase</p>
      <h2>{ex.prompt}</h2>
      <div className="build-answer" aria-live="polite">
        {picked.length === 0 && <span className="muted">Toca las palabras…</span>}
        {picked.map((i, pos) => (
          <button
            key={`${i}-${pos}`}
            className="chip chosen-chip"
            disabled={!!feedback}
            onClick={() => setPicked(picked.filter((_, p) => p !== pos))}
          >
            {ex.chips[i]}
          </button>
        ))}
      </div>
      <div className="chips">
        {ex.chips.map((c, i) => (
          <button
            key={i}
            className="chip"
            disabled={!!feedback || picked.includes(i)}
            onClick={() => {
              speak(c)
              setPicked([...picked, i])
            }}
          >
            {c}
          </button>
        ))}
      </div>
      {!feedback && (
        <button
          className="btn btn-primary btn-check"
          disabled={picked.length === 0}
          onClick={() => onGrade(normalize(sentence) === normalize(ex.answer) ? 'correct' : 'wrong', ex.answer)}
        >
          Comprobar
        </button>
      )}
    </div>
  )
}
