// Pronunciation using the browser's built-in text-to-speech, preferring a Mexican voice.

let cachedVoice: SpeechSynthesisVoice | null | undefined

function pickVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const byLang = (lang: string) => voices.find((v) => v.lang.replace('_', '-').toLowerCase() === lang)
  return (
    byLang('es-mx') ??
    byLang('es-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('es')) ??
    null
  )
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickVoice()
  }
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text: string, rate = 0.9): void {
  if (!canSpeak()) return
  if (cachedVoice === undefined || cachedVoice === null) cachedVoice = pickVoice()
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/[¿¡]/g, ''))
  u.lang = cachedVoice?.lang ?? 'es-MX'
  if (cachedVoice) u.voice = cachedVoice
  u.rate = rate
  window.speechSynthesis.speak(u)
}
