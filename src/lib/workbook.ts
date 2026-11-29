// The daily workbook (Cuaderno): a fresh worksheet for each date, the same all day.
import { allLessons, allWords } from '../data/course'
import { conjugate, persons, tenses, verbs, type TenseId } from '../data/verbs'

export type WorkbookItem = {
  section: 'vocab' | 'conj' | 'translate' | 'listen' | 'write'
  prompt: string
  /** extra line under the prompt */
  detail?: string
  answers: string[]
  /** for listening items: the Spanish to play */
  audio?: string
  /** for writing items: the word that must appear */
  mustUse?: string
}

export const SECTIONS: Record<WorkbookItem['section'], { title: string; instructions: string }> = {
  vocab: { title: '1 · Vocabulario', instructions: 'Escribe la palabra en español.' },
  conj: { title: '2 · Conjugación', instructions: 'Conjuga el verbo.' },
  translate: { title: '3 · Traducción', instructions: 'Traduce al español.' },
  listen: { title: '4 · Escucha', instructions: 'Escucha y escribe lo que oyes.' },
  write: { title: '5 · Escribe', instructions: 'Escribe tu propia frase (4 palabras o más).' },
}

/** Small seeded random number generator, so a date always gives the same worksheet. */
function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(rand: () => number, arr: T[], n: number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

const WRITE_WORDS = ['ahorita', 'chamba', 'padre', 'platicar', 'camión', 'comida', 'familia', 'mercado', 'tacos', 'cuate', 'lana', 'quiero', 'casa', 'mañana']

const TENSE_POOL: TenseId[] = ['presente', 'preterito', 'futuro', 'imperfecto']

export function buildWorkbook(date: string): WorkbookItem[] {
  const rand = seeded(`cuaderno-${date}`)
  const items: WorkbookItem[] = []

  // 1. Vocabulary: English -> Spanish
  for (const w of pick(rand, allWords, 5)) {
    // Accept every course word with the same meaning (cool: chido or padre).
    const same = allWords.filter((o) => o.en === w.en)
    items.push({ section: 'vocab', prompt: w.en, answers: [w.es, ...same.flatMap((o) => [o.es, ...(o.alsoEs ?? [])])] })
  }

  // 2. Conjugation
  const regularish = verbs.filter((v) => !['haber'].includes(v.inf))
  for (const v of pick(rand, regularish, 4)) {
    const tense = TENSE_POOL[Math.floor(rand() * TENSE_POOL.length)]
    const pi = Math.floor(rand() * persons.length)
    const form = conjugate(v, tense)[pi]
    const tenseName = tenses.find((t) => t.id === tense)!.name
    const person = persons[pi].split(' / ')[0]
    items.push({ section: 'conj', prompt: `${v.inf} → ${person}`, detail: `${tenseName} · ${v.en}`, answers: [form, `${person} ${form}`] })
  }

  // 3 & 4. Phrases: translate three, listen to two
  const phrases = pick(
    rand,
    allLessons.flatMap((l) => l.phrases),
    5,
  )
  for (const p of phrases.slice(0, 3)) items.push({ section: 'translate', prompt: p.en, answers: [p.es, ...(p.alsoEs ?? [])] })
  for (const p of phrases.slice(3, 5)) items.push({ section: 'listen', prompt: 'Escucha la frase', audio: p.es, answers: [p.es, ...(p.alsoEs ?? [])], detail: p.en })

  // 5. Free writing with a given word
  const word = WRITE_WORDS[Math.floor(rand() * WRITE_WORDS.length)]
  items.push({ section: 'write', prompt: `Usa la palabra «${word}»`, mustUse: word, answers: [] })

  return items
}

function plain(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Checks a free-writing answer: at least 4 words, and it uses the given word (any form). */
export function checkWriting(text: string, mustUse: string): 'ok' | 'short' | 'missing' {
  const words = text.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w))
  if (words.length < 4) return 'short'
  const stem = plain(mustUse).slice(0, Math.max(4, plain(mustUse).length - 2))
  return words.some((w) => plain(w).includes(stem)) ? 'ok' : 'missing'
}
