import { useState } from 'react'
import { Link } from 'react-router-dom'
import { allWords } from '../data/course'
import { dueCards, Rating, reviewCard, useProgress } from '../lib/progress'
import SpeakButton from '../components/SpeakButton'
import AutoSpeak from '../components/AutoSpeak'
import { playCorrect, playWrong } from '../lib/sounds'

export default function Review() {
  const p = useProgress()
  const [flipped, setFlipped] = useState(false)
  const [reviewed, setReviewed] = useState(0)
  const due = dueCards()
  const total = Object.keys(p.cards).length
  const currentId = due[0]
  const word: { id: string; es: string; en: string; mx?: string } | undefined =
    allWords.find((w) => w.id === currentId) ??
    (currentId && p.extra[currentId] ? { id: currentId, ...p.extra[currentId] } : undefined)

  if (total === 0) {
    return (
      <div className="card center">
        <h1>Repasar</h1>
        <p>Your flashcards appear here after you finish a lesson. Each card comes back right before you would forget it (spaced repetition).</p>
        <Link to="/" className="btn btn-primary">Empezar una lección</Link>
      </div>
    )
  }

  if (!word) {
    const next = Object.values(p.cards).map((c) => new Date(c.due).getTime()).sort((a, b) => a - b)[0]
    return (
      <div className="card center">
        <div className="finish-emoji" aria-hidden="true">✅</div>
        <h1>¡Ya terminaste!</h1>
        <p>{reviewed > 0 ? `You reviewed ${reviewed} ${reviewed === 1 ? 'card' : 'cards'}. ` : ''}No cards are due right now.</p>
        {next && <p className="muted">Next card due {formatWhen(next)}.</p>}
        <p className="muted">{total} words in your deck.</p>
        <Link to="/" className="btn btn-primary">Aprender más palabras</Link>
      </div>
    )
  }

  function rate(r: Rating.Again | Rating.Hard | Rating.Good | Rating.Easy) {
    if (r === Rating.Again) playWrong()
    else if (r === Rating.Good || r === Rating.Easy) playCorrect()
    reviewCard(word!.id, r)
    setReviewed((n) => n + 1)
    setFlipped(false)
  }

  return (
    <div className="review">
      <p className="muted center-text">
        {due.length} {due.length === 1 ? 'tarjeta' : 'tarjetas'} para hoy
      </p>
      <button
        className={`flashcard ${flipped ? 'flipped' : ''}`}
        onClick={() => setFlipped(true)}
        aria-label={flipped ? 'Card answer' : 'Tap to show the answer'}
      >
        <span className="fc-es" lang="es-MX">{word.es}</span>
        {!flipped && <span className="muted">Toca para ver la respuesta</span>}
        {flipped && (
          <>
            <AutoSpeak text={word.es} />
            <span className="fc-en">{word.en}</span>
            {word.mx && <span className="mx-note">🇲🇽 {word.mx}</span>}
          </>
        )}
      </button>
      <div className="row center-row">
        <SpeakButton text={word.es} />
        <SpeakButton text={word.es} slow />
      </div>
      {flipped ? (
        <div className="grades">
          <button className="grade again" onClick={() => rate(Rating.Again)}>Otra vez<small>Forgot</small></button>
          <button className="grade hard" onClick={() => rate(Rating.Hard)}>Difícil<small>Hard</small></button>
          <button className="grade good" onClick={() => rate(Rating.Good)}>Bien<small>Good</small></button>
          <button className="grade easy" onClick={() => rate(Rating.Easy)}>Fácil<small>Easy</small></button>
        </div>
      ) : (
        <button className="btn btn-primary btn-big" onClick={() => setFlipped(true)}>Mostrar</button>
      )}
    </div>
  )
}

function formatWhen(ts: number): string {
  const mins = Math.round((ts - Date.now()) / 60000)
  if (mins < 60) return `in ${Math.max(1, mins)} min`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `in ${hrs} h`
  return `in ${Math.round(hrs / 24)} days`
}
