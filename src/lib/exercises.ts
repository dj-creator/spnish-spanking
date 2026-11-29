import { allWords, type Lesson, type Phrase, type Word } from '../data/course'

export type Exercise =
  | { kind: 'teach'; word: Word }
  | { kind: 'pickEn'; word: Word; options: string[]; answer: string }
  | { kind: 'pickEs'; word: Word; options: string[]; answer: string }
  | { kind: 'type'; prompt: string; answers: string[]; hintEs: string }
  | { kind: 'listen'; audio: string; answers: string[]; meaning: string }
  | { kind: 'build'; prompt: string; answer: string; chips: string[] }

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickDistractors<T>(pool: T[], exclude: (t: T) => boolean, n: number): T[] {
  return shuffle(pool.filter((p) => !exclude(p))).slice(0, n)
}

function tokens(s: string): string[] {
  return s
    .replace(/[¿?¡!.,]/g, '')
    .split(/\s+/)
    .filter(Boolean)
}

function wordAnswersEs(w: Word): string[] {
  return [w.es, ...(w.alsoEs ?? [])]
}

function phraseAnswersEs(p: Phrase): string[] {
  return [p.es, ...(p.alsoEs ?? [])]
}

export function buildLesson(lesson: Lesson): Exercise[] {
  const words = lesson.words
  const others = allWords.filter((w) => !words.some((lw) => lw.es === w.es))
  const pool = [...words, ...others]

  const intro: Exercise[] = []
  // Teach two words, then quiz them, so it never feels like a wall of new vocab.
  words.forEach((w, i) => {
    intro.push({ kind: 'teach', word: w })
    if (i % 2 === 1 || i === words.length - 1) {
      const recent = words.slice(Math.max(0, i - 1), i + 1)
      for (const rw of recent) {
        const opts = [rw.en, ...pickDistractors(pool, (p) => p.en === rw.en, 3).map((p) => p.en)]
        intro.push({ kind: 'pickEn', word: rw, options: shuffle(opts), answer: rw.en })
      }
    }
  })

  const practice: Exercise[] = []
  for (const w of shuffle(words)) {
    const r = Math.random()
    if (r < 0.5) {
      practice.push({ kind: 'type', prompt: w.en, answers: wordAnswersEs(w), hintEs: w.es })
    } else {
      const opts = [w.es, ...pickDistractors(pool, (p) => p.es === w.es, 3).map((p) => p.es)]
      practice.push({ kind: 'pickEs', word: w, options: shuffle(opts), answer: w.es })
    }
  }

  const phrases: Exercise[] = []
  lesson.phrases.forEach((p, i) => {
    const kind = i % 3
    if (kind === 0) {
      const extra = pickDistractors(
        pool.flatMap((w) => tokens(w.es)),
        (t) => tokens(p.es).some((pt) => pt.toLowerCase() === t.toLowerCase()),
        3,
      )
      phrases.push({ kind: 'build', prompt: p.en, answer: p.es, chips: shuffle([...tokens(p.es), ...extra]) })
    } else if (kind === 1) {
      phrases.push({ kind: 'listen', audio: p.es, answers: phraseAnswersEs(p), meaning: p.en })
    } else {
      phrases.push({ kind: 'type', prompt: p.en, answers: phraseAnswersEs(p), hintEs: p.es })
    }
  })

  return [...intro, ...practice, ...shuffle(phrases)]
}
