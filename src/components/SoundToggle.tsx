import { useSyncExternalStore } from 'react'
import { isSoundOn, onSoundChange, playCorrect, setSoundOn } from '../lib/sounds'

/** Turns the answer sounds on or off; plays the cha-ching when turned on. */
export default function SoundToggle() {
  const on = useSyncExternalStore(onSoundChange, isSoundOn)
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => {
        setSoundOn(!on)
        if (!on) playCorrect()
      }}
      aria-pressed={on}
      aria-label={on ? 'Silenciar los sonidos de respuestas' : 'Activar los sonidos de respuestas'}
      title={on ? 'Sonidos: sí' : 'Sonidos: no'}
    >
      {on ? '🔊' : '🔇'}
    </button>
  )
}
