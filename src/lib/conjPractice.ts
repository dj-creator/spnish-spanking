// Worksheets and quizzes for the conjugation course.
import type { ConjUnit } from '../data/conjCourse'
import { conjugate, findVerb, persons, tenses, type TenseId, type VerbDef } from '../data/verbs'

const PERSON_SHORT = ['yo', 'tú', 'él', 'nosotros', 'ellos'] as const

// Subjects for example sentences, by person (0 = yo … 4 = ellos / ustedes).
const SUBJECTS: string[][] = [
  ['Yo'],
  ['Tú'],
  ['Mi mamá', 'Mi cuate', 'Usted', 'Ella', 'Mi abuelita'],
  ['Nosotros', 'Mi familia y yo'],
  ['Mis primos', 'Ustedes', 'Ellos', 'Mis papás'],
]

// Time words that signal each tense.
const MARKERS: Record<TenseId, string[]> = {
  presente: ['todos los días', 'los domingos', 'siempre', 'cada semana'],
  progresivo: ['ahorita', 'en este momento'],
  preterito: ['ayer', 'anoche', 'el sábado pasado', 'la semana pasada'],
  imperfecto: ['cuando era niño', 'antes', 'todos los veranos', 'de chavo'],
  perfecto: ['esta semana', 'hoy', 'ya'],
  irA: ['mañana', 'el fin de semana', 'más tarde'],
  futuro: ['el año que viene', 'algún día', 'en diciembre'],
  condicional: ['con más lana', 'en tu lugar', 'si pudiera'],
  subjuntivo: [''],
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const one = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

export function tenseName(t: TenseId) {
  return tenses.find((x) => x.id === t)!
}

type Sentence = { before: string; after: string; inf: string; answer: string; tense: TenseId; person: number }

/** "Ayer yo ___ (comer) tacos." style sentence with a blank. */
export function makeSentence(v: VerbDef, tense: TenseId, person: number): Sentence {
  const answer = conjugate(v, tense)[person]
  const subject = one(SUBJECTS[person])
  if (tense === 'subjuntivo') {
    // "Mi mamá quiere que yo ___ (estudiar)."  /  "Ojalá que tú ___ (venir)."
    const lead = person === 0 ? 'Mi mamá quiere que yo' : one(['Quiero que', 'Ojalá que', 'Es importante que']) + ' ' + subject.toLowerCase().replace(/^usted$/, 'usted')
    return { before: `${lead} `, after: ` (${v.inf}).`, inf: v.inf, answer, tense, person }
  }
  const marker = one(MARKERS[tense])
  const startWithMarker = Math.random() < 0.5 && marker !== 'ya'
  if (startWithMarker) {
    const m = marker.charAt(0).toUpperCase() + marker.slice(1)
    return { before: `${m}, ${subject.toLowerCase().replace(/^yo$/, 'yo').replace(/^tú$/, 'tú')} `, after: ` (${v.inf}).`, inf: v.inf, answer, tense, person }
  }
  return { before: `${subject} `, after: ` (${v.inf})${marker ? ' ' + marker : ''}.`, inf: v.inf, answer, tense, person }
}

/* ---------------- Worksheet ---------------- */

export type SheetItem = { kind: 'table'; verb: string; tense: TenseId; answers: string[] } | { kind: 'form'; verb: string; tense: TenseId; person: number; answer: string } | ({ kind: 'sentence' } & Sentence)

export function buildWorksheet(unit: ConjUnit): SheetItem[] {
  const verbs = shuffle(unit.verbs).map((v) => findVerb(v)!).filter(Boolean)
  const items: SheetItem[] = []
  // Part A: a full table
  const tableVerb = verbs[0]
  const tableTense = unit.tenses[0]
  items.push({ kind: 'table', verb: tableVerb.inf, tense: tableTense, answers: conjugate(tableVerb, tableTense) })
  // Part B: six single forms
  for (let i = 0; i < 6; i++) {
    const v = verbs[(i + 1) % verbs.length]
    const tense = unit.tenses[i % unit.tenses.length]
    const person = Math.floor(Math.random() * 5)
    items.push({ kind: 'form', verb: v.inf, tense, person, answer: conjugate(v, tense)[person] })
  }
  // Part C: four sentences
  for (let i = 0; i < 4; i++) {
    const v = verbs[(i + 7) % verbs.length]
    const tense = unit.tenses[(i + 1) % unit.tenses.length]
    items.push({ kind: 'sentence', ...makeSentence(v, tense, Math.floor(Math.random() * 5)) })
  }
  return items
}

/* ---------------- Quiz ---------------- */

export type QuizQ =
  | { kind: 'form'; prompt: string; detail: string; answer: string; options: string[] }
  | { kind: 'sentence'; before: string; after: string; detail: string; answer: string; options: string[] }
  | { kind: 'which'; form: string; verb: string; answer: string; options: string[] }

/** Wrong-but-plausible forms: other persons, other tenses, and the "regular" form of an irregular verb. */
function distractors(v: VerbDef, tense: TenseId, person: number, pool: TenseId[]): string[] {
  const right = conjugate(v, tense)[person]
  const out = new Set<string>()
  const sameTense = conjugate(v, tense)
  for (const p of shuffle([0, 1, 2, 3, 4])) if (sameTense[p] !== right) out.add(sameTense[p])
  for (const t of shuffle(pool.length > 1 ? pool : (['presente', 'preterito', 'imperfecto', 'futuro', 'condicional'] as TenseId[]))) {
    if (t === tense) continue
    const f = conjugate(v, t)[person]
    if (f !== right) out.add(f)
  }
  // The "regularized" mistake learners really make (sabo, vene), but not for tiny verbs like ser or ir.
  const regular = v.inf.length >= 5 ? conjugate({ inf: v.inf, en: v.en }, tense)[person] : right
  const extra = regular !== right ? [regular] : []
  const picked = [...extra, ...shuffle([...out]).filter((x) => !extra.includes(x))]
  return picked.slice(0, 3)
}

export function buildQuiz(units: ConjUnit[], count = 10): QuizQ[] {
  const qs: QuizQ[] = []
  const allTenses = [...new Set(units.flatMap((u) => u.tenses))]
  for (let n = 0; n < count; n++) {
    const unit = one(units)
    const v = findVerb(one(unit.verbs))!
    const tense = one(unit.tenses)
    const person = Math.floor(Math.random() * 5)
    const answer = conjugate(v, tense)[person]
    const kind = allTenses.length > 1 && n % 4 === 3 ? 'which' : n % 2 === 0 ? 'form' : 'sentence'
    if (kind === 'which') {
      // The unit's own tenses first, then others, so there are always four choices.
      const label = (t: TenseId) => `${tenseName(t).name} · ${tenseName(t).en}`
      const others = [...allTenses, ...shuffle(tenses.map((t) => t.id))].filter((t, k, arr) => t !== tense && arr.indexOf(t) === k)
      const names = others.slice(0, 3).map(label)
      const right = label(tense)
      // Skip forms that look the same in two of the tenses being tested (e.g. hablamos).
      const ambiguous = allTenses.some((t) => t !== tense && conjugate(v, t).includes(answer))
      if (!ambiguous) {
        qs.push({ kind: 'which', form: answer, verb: v.inf, answer: right, options: shuffle([right, ...names]) })
        continue
      }
    }
    const options = shuffle([answer, ...distractors(v, tense, person, allTenses)])
    if (kind === 'sentence') {
      const s = makeSentence(v, tense, person)
      qs.push({ kind: 'sentence', before: s.before, after: s.after, detail: `${tenseName(tense).name}`, answer: s.answer, options: shuffle([s.answer, ...distractors(v, tense, person, allTenses)]) })
    } else {
      qs.push({ kind: 'form', prompt: `${v.inf} → ${PERSON_SHORT[person]}`, detail: `${tenseName(tense).name} · ${v.en}`, answer, options })
    }
  }
  return qs
}

export { persons, PERSON_SHORT }
