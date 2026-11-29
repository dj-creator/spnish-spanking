import { NavLink, Outlet } from 'react-router-dom'
import PapelPicado from './PapelPicado'
import { dueCards, streakStats, useProgress } from '../lib/progress'
import ThemeToggle from './ThemeToggle'
import SoundToggle from './SoundToggle'

const links = [
  { to: '/', label: 'Aprender', icon: '🌮', end: true },
  { to: '/diario', label: 'Diario', icon: '📅' },
  { to: '/traductor', label: 'Traductor', icon: '💬' },
  { to: '/repasar', label: 'Repasar', icon: '🃏' },
  { to: '/diccionario', label: 'Diccionario', icon: '📖' },
  { to: '/conjugar', label: 'Conjugar', icon: '🔁' },
  { to: '/canciones', label: 'Canciones', icon: '🎵' },
  { to: '/videos', label: 'Videos', icon: '▶️' },
]

export default function Layout() {
  const p = useProgress()
  const due = dueCards().length
  return (
    <div className="shell">
      <header className="top">
        <PapelPicado />
        <div className="top-bar">
          <NavLink to="/" className="brand">
            <span className="brand-name">
              <span className="brand-mark">¡</span>Spnish Spanking<span className="brand-mark">!</span>
            </span>
            <small>Español de México</small>
          </NavLink>
          <div className="stats" aria-label="Your progress">
            <span title="Racha: days in a row with the daily workbook and a conjugation lesson done">🔥 {streakStats(p.days).current}</span>
            <span title="Experience points">⭐ {p.xp}</span>
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
        <nav className="nav">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
              <span className="nav-icon" aria-hidden="true">{l.icon}</span>
              <span>{l.label}</span>
              {l.to === '/repasar' && due > 0 && <span className="badge">{due}</span>}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
