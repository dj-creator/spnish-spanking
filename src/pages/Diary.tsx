import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dayKey, qualifies, streakStats, unitComplete, useProgress, type DayLog } from '../lib/progress'
import { conjCourse } from '../data/conjCourse'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] // Monday first, as in Mexico

function minutes(sec: number) {
  return Math.floor(sec / 60)
}

function status(day: DayLog | undefined): 'done' | 'partial' | 'none' {
  if (qualifies(day)) return 'done'
  if (day && (day.seconds >= 60 || day.conj || (day.wb?.solved.length ?? 0) > 0)) return 'partial'
  return 'none'
}

export default function Diary() {
  const p = useProgress()
  const now = new Date()
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))
  const [selected, setSelected] = useState(dayKey(now))
  const todayKey = dayKey(now)
  const today = p.days[todayKey]
  const stats = streakStats(p.days)
  const secondsToday = today?.seconds ?? 0
  const wbDone = !!today?.wb?.done
  const wbSolved = today?.wb?.solved.length ?? 0
  const conjDone = !!today?.conj
  const nextUnit = conjCourse.find((u) => !unitComplete(p.conj?.[u.id])) ?? conjCourse[0]

  // Build the grid: blanks before the 1st, then each day of the month.
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  const monthLabel = month.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
  const isCurrentMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()

  const sel = p.days[selected]
  const selDate = new Date(`${selected}T12:00:00`)

  return (
    <div className="diary">
      <h1>Diario</h1>

      <section className="card today-card" aria-label="Today">
        <h2 className="small-head">Hoy</h2>
        <div className="goal">
          <div className="goal-row">
            <span className="goal-icon" aria-hidden="true">📓</span>
            <div className="goal-body">
              <p>
                <strong>Cuaderno del día</strong> <span className="muted">{wbDone ? 'terminado' : `${wbSolved}/15 ejercicios`}</span>
              </p>
              {!wbDone && (
                <Link className="btn btn-primary" to="/cuaderno">
                  {wbSolved ? 'Continuar el cuaderno' : 'Empezar el cuaderno'}
                </Link>
              )}
            </div>
            <span className={`goal-check ${wbDone ? 'on' : ''}`}>{wbDone ? '✓' : ''}</span>
          </div>
          <div className="goal-row">
            <span className="goal-icon" aria-hidden="true">🔁</span>
            <div className="goal-body">
              <p>
                <strong>Lección de conjugación</strong>{' '}
                <span className="muted">{conjDone ? 'terminada' : 'finish a worksheet, or score 80% on a quiz'}</span>
              </p>
              {!conjDone && (
                <Link className="btn btn-primary" to={`/conjugar/curso/${nextUnit.id}`}>
                  {nextUnit.emoji} {nextUnit.title}
                </Link>
              )}
            </div>
            <span className={`goal-check ${conjDone ? 'on' : ''}`}>{conjDone ? '✓' : ''}</span>
          </div>
        </div>
        <p className={`today-verdict ${qualifies(today) ? 'ok' : ''}`}>
          {qualifies(today) ? '🔥 ¡Día completo! Today counts toward your streak.' : 'Finish both to count today toward your streak.'}
        </p>
        <p className="muted small-note">⏱ {minutes(secondsToday)} min de estudio hoy</p>
      </section>

      <section className="streak-stats" aria-label="Streak">
        <div className="stat"><span className="stat-num">🔥 {stats.current}</span><span className="muted">racha actual</span></div>
        <div className="stat"><span className="stat-num">🏆 {stats.best}</span><span className="muted">mejor racha</span></div>
        <div className="stat"><span className="stat-num">📅 {stats.total}</span><span className="muted">días completos</span></div>
      </section>

      <section className="card calendar">
        <header className="cal-head">
          <button className="icon-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Mes anterior">‹</button>
          <h2>{monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}</h2>
          <button className="icon-btn" disabled={isCurrentMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Mes siguiente">›</button>
        </header>
        <div className="cal-grid" role="grid">
          {WEEKDAYS.map((d, i) => (
            <span key={i} className="cal-wd" aria-hidden="true">{d}</span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`b${i}`} />
            const k = dayKey(d)
            const st = status(p.days[k])
            const future = d > now && k !== todayKey
            return (
              <button
                key={k}
                className={`cal-day ${st} ${k === todayKey ? 'today' : ''} ${k === selected ? 'selected' : ''}`}
                disabled={future}
                onClick={() => setSelected(k)}
                aria-label={`${d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}: ${st === 'done' ? 'completo' : st === 'partial' ? 'a medias' : 'sin estudio'}`}
              >
                {d.getDate()}
                {st === 'done' && <span className="cal-flame" aria-hidden="true">🔥</span>}
              </button>
            )
          })}
        </div>
        <div className="cal-legend">
          <span><i className="dot done" /> Completo</span>
          <span><i className="dot partial" /> A medias</span>
          <span><i className="dot none" /> Sin estudio</span>
        </div>
      </section>

      <section className="card day-detail" aria-live="polite">
        <h2 className="small-head">{selDate.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        {sel ? (
          <ul>
            <li>⏱ {minutes(sel.seconds)} min de estudio</li>
            <li>🔁 Conjugación: {sel.conj ? 'terminada' : 'no'}</li>
            <li>
              📓 Cuaderno: {sel.wb?.done ? `terminado · ${sel.wb.firstTry.length}/15 al primer intento` : sel.wb ? `${sel.wb.solved.length}/15` : 'no empezado'}
            </li>
            <li>{qualifies(sel) ? '🔥 Cuenta para la racha' : 'No cuenta para la racha'}</li>
          </ul>
        ) : (
          <p className="muted">No study recorded this day.</p>
        )}
      </section>
    </div>
  )
}
