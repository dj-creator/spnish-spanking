import { useSyncExternalStore } from 'react'
import { isSoundOn, onSoundChange, playCorrect, setSoundOn } from '../lib/sounds'

/** Turns the mariachi celebration on or off; plays a sample when turned on. */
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
      aria-label={on ? 'Silenciar la música de respuestas correctas' : 'Activar la música de respuestas correctas'}
      title={on ? 'Música: sí' : 'Música: no'}
    >
      {on ? '🎺' : '🔇'}
    </button>
  )
}
