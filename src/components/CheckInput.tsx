import { useState } from 'react'
import { check } from '../lib/answer'
import { playCorrect, playWrong } from '../lib/sounds'

const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ']

/** A text box that checks a Spanish answer, plays the right/wrong sound,
 *  and shows the answer after two misses so the learner can copy it. */
export default function CheckInput({
  answers,
  label,
  onSolved,
  compact,
}: {
  answers: string[]
  label: string
  onSolved: (firstTry: boolean) => void
  compact?: boolean
}) {
  const [value, setValue] = useState('')
  const [tries, setTries] = useState(0)
  const [solved, setSolved] = useState(false)
  const [msg, setMsg] = useState('')
  const [accentNote, setAccentNote] = useState(false)

  function submit() {
    if (solved || !value.trim()) return
    const v = check(value, answers)
    if (v === 'wrong') {
      playWrong()
      const n = tries + 1
      setTries(n)
      setMsg(n >= 2 ? `Respuesta: ${answers[0]}` : 'Inténtalo otra vez.')
      return
    }
    playCorrect()
    setSolved(true)
    setAccentNote(v === 'accent')
    setMsg('')
    onSolved(tries === 0)
  }

  if (solved) {
    return (
      <span className="ci-solved" lang="es-MX">
        ✓ {value.trim()}
        {accentNote && <span className="muted"> · {answers[0]}</span>}
      </span>
    )
  }
  return (
    <form
      className={`ci ${compact ? 'ci-compact' : ''} ${tries ? 'ci-wrong' : ''}`}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="ci-row">
        <input
          className="answer-input"
          lang="es-MX"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label={label}
          placeholder="…"
        />
        <button className="btn btn-primary ci-btn" type="submit" disabled={!value.trim()} aria-label={`Revisar: ${label}`}>
          ✓
        </button>
      </div>
      {!compact && (
        <div className="accent-keys ci-keys" aria-label="Special characters">
          {ACCENTS.map((a) => (
            <button type="button" key={a} onClick={() => setValue((x) => x + a)}>
              {a}
            </button>
          ))}
        </div>
      )}
      {msg && <p className="wb-message">{msg}</p>}
    </form>
  )
}
