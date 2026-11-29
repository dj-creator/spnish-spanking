import { Link } from 'react-router-dom'
import { course } from '../data/course'
import { dayKey, dueCards, GOAL_SECONDS, qualifies, useProgress } from '../lib/progress'

export default function Home() {
  const p = useProgress()
  const due = dueCards().length
  const flat = course.flatMap((u) => u.lessons)
  const nextLesson = flat.find((l) => !p.completed[l.id])

  const today = p.days[dayKey()]
  const mins = Math.floor((today?.seconds ?? 0) / 60)
  const wbDone = !!today?.wb?.done

  return (
    <div className="home">
      <Link to={qualifies(today) ? '/diario' : wbDone ? '/diario' : '/cuaderno'} className={`card daily-card ${qualifies(today) ? 'complete' : ''}`}>
        <span className="daily-title">{qualifies(today) ? '🔥 ¡Día completo!' : '📅 Tu tarea de hoy'}</span>
        <span className="daily-items">
          <span className={wbDone ? 'ok' : ''}>{wbDone ? '✓' : '○'} 📓 Cuaderno</span>
          <span className={(today?.seconds ?? 0) >= GOAL_SECONDS ? 'ok' : ''}>
            {(today?.seconds ?? 0) >= GOAL_SECONDS ? '✓' : '○'} ⏱ {Math.min(mins, 15)}/15 min
          </span>
        </span>
        <span className="daily-go" aria-hidden="true">→</span>
      </Link>
      <section className="hero card">
        <div>
          <h1>¡Bienvenido!</h1>
          <p>Learn the Spanish people actually speak in Mexico: tacos, camiones, abuelitas and “¿mande?”.</p>
        </div>
        <div className="hero-actions">
          {nextLesson && (
            <Link className="btn btn-primary" to={`/leccion/${nextLesson.id}`}>
              {Object.keys(p.completed).length ? 'Continuar' : 'Empezar'}: {nextLesson.title}
            </Link>
          )}
          {due > 0 && (
            <Link className="btn" to="/repasar">
              Repasar {due} {due === 1 ? 'tarjeta' : 'tarjetas'}
            </Link>
          )}
        </div>
      </section>

      {course.map((unit) => {
        const done = unit.lessons.filter((l) => p.completed[l.id]).length
        return (
          <section key={unit.id} className="unit" style={{ ['--unit' as string]: unit.color }}>
            <header className="unit-head">
              <div>
                <h2>{unit.title}</h2>
                <p>{unit.subtitle}</p>
              </div>
              <span className="unit-count">
                {done}/{unit.lessons.length}
              </span>
            </header>
            <ol className="lesson-list">
              {unit.lessons.map((l) => {
                const times = p.completed[l.id] ?? 0
                const isNext = nextLesson?.id === l.id
                return (
                  <li key={l.id}>
                    <Link to={`/leccion/${l.id}`} className={`lesson-tile ${times ? 'done' : ''} ${isNext ? 'next' : ''}`}>
                      <span className="lesson-emoji" aria-hidden="true">{l.emoji}</span>
                      <span className="lesson-title">{l.title}</span>
                      <span className="lesson-meta">
                        {times ? `✓ ${times === 1 ? 'Completada' : `×${times}`}` : isNext ? '¡Sigue!' : `${l.words.length} palabras`}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
