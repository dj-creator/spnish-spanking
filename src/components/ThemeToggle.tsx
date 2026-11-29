import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'
const KEY = 'spnish-spanking:theme'

function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme
  if (set === 'light' || set === 'dark') return set
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Switches between light and dark mode and remembers the choice on this device. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1b1412' : '#fff8ec')
  }, [theme])

  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => {
        setTheme(next)
        try {
          localStorage.setItem(KEY, next)
        } catch {
          /* storage unavailable: the choice lasts for this visit */
        }
      }}
      aria-label={next === 'dark' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
      title={next === 'dark' ? 'Modo oscuro' : 'Modo claro'}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
