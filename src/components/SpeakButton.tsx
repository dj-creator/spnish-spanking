import { canSpeak, speak } from '../lib/speech'

export default function SpeakButton({ text, slow, label }: { text: string; slow?: boolean; label?: string }) {
  if (!canSpeak()) return null
  return (
    <button
      type="button"
      className="speak"
      onClick={(e) => {
        e.stopPropagation()
        speak(text, slow ? 0.6 : 0.9)
      }}
      aria-label={label ?? `Escuchar: ${text}`}
      title={slow ? 'Slow' : 'Listen'}
    >
      {slow ? '🐢' : '🔊'}
    </button>
  )
}
