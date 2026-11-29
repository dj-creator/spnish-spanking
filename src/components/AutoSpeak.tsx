import { useEffect } from 'react'
import { speak } from '../lib/speech'

/** Plays the text once when the component appears. */
export default function AutoSpeak({ text }: { text: string }) {
  useEffect(() => {
    const t = setTimeout(() => speak(text), 150)
    return () => clearTimeout(t)
  }, [text])
  return null
}
