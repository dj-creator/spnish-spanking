// Saves the learner's progress in this browser (localStorage).
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { useSyncExternalStore } from 'react'

export type Progress = {
  completed: Record<string, number> // lessonId -> times completed
  xp: number
  streak: { count: number; lastDay: string | null }
  cards: Record<string, Card> // wordId -> flashcard schedule
  videos: { id: string; title: string; addedAt: string }[]
  /** Words added to flashcards from the full dictionary (not from a lesson) */
  extra: Record<string, { es: string; en: string }>
  recent: string[]
  /** Daily log: active study time and the daily workbook, keyed by local date (YYYY-MM-DD) */
  days: Record<string, DayLog>
  /** Conjugation course progress by unit id */
  conj: Record<string, ConjProgress>
}

export type ConjProgress = { read?: boolean; sheet?: boolean; quizBest?: number }

export type WorkbookState = {
  /** Items answered correctly (eventually) */
  solved: number[]
  /** Items answered correctly on the first try */
  firstTry: number[]
  /** Items answered wrong at least once */
  missed: number[]
  done: boolean
}

export type DayLog = {
  seconds: number
  wb?: WorkbookState
  /** Finished a conjugation worksheet or scored 80%+ on a conjugation quiz this day */
  conj?: boolean
}



const KEY = 'spnish-spanking:progress:v1'

const empty: Progress = { completed: {}, xp: 0, streak: { count: 0, lastDay: null }, cards: {}, videos: [], extra: {}, recent: [], days: {}, conj: {} }

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    return { ...empty, ...JSON.parse(raw) }
  } catch {
    return empty
  }
}

let state: Progress = load()
const listeners = new Set<() => void>()

function save(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage may be unavailable (private mode); progress lasts for this visit only */
  }
  listeners.forEach((l) => l())
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

export function getProgress(): Progress {
  return state
}

function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function bumpStreak(s: Progress['streak']): Progress['streak'] {
  const t = today()
  if (s.lastDay === t) return s
  const y = new Date()
  y.setDate(y.getDate() - 1)
  const yesterday = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`
  return { count: s.lastDay === yesterday ? s.count + 1 : 1, lastDay: t }
}

export function completeLesson(lessonId: string, wordIds: string[], xp: number) {
  const cards = { ...state.cards }
  for (const id of wordIds) if (!cards[id]) cards[id] = createEmptyCard(new Date())
  save({
    ...state,
    completed: { ...state.completed, [lessonId]: (state.completed[lessonId] ?? 0) + 1 },
    xp: state.xp + xp,
    streak: bumpStreak(state.streak),
    cards,
  })
}

const scheduler = fsrs({ enable_fuzz: true })

export function dueCards(now = new Date()): string[] {
  return Object.entries(state.cards)
    .filter(([, c]) => new Date(c.due).getTime() <= now.getTime())
    .sort(([, a], [, b]) => new Date(a.due).getTime() - new Date(b.due).getTime())
    .map(([id]) => id)
}

export function reviewCard(wordId: string, grade: Grade) {
  const card = state.cards[wordId]
  if (!card) return
  const next = scheduler.next(card, new Date(), grade).card
  save({
    ...state,
    cards: { ...state.cards, [wordId]: next },
    xp: state.xp + (grade === Rating.Again ? 0 : 2),
    streak: bumpStreak(state.streak),
  })
}

export function addToFlashcards(wordId: string, word?: { es: string; en: string }) {
  if (state.cards[wordId]) return
  save({
    ...state,
    cards: { ...state.cards, [wordId]: createEmptyCard(new Date()) },
    extra: word ? { ...state.extra, [wordId]: word } : state.extra,
  })
}

export function rememberSearch(word: string) {
  const recent = [word, ...state.recent.filter((w) => w !== word)].slice(0, 12)
  if (recent.join() !== state.recent.join()) save({ ...state, recent })
}

export function addVideo(id: string, title: string) {
  if (state.videos.some((v) => v.id === id)) return
  save({ ...state, videos: [{ id, title, addedAt: new Date().toISOString() }, ...state.videos] })
}

export function removeVideo(id: string) {
  save({ ...state, videos: state.videos.filter((v) => v.id !== id) })
}

export function removeRecent(word: string) {
  save({ ...state, recent: state.recent.filter((w) => w !== word) })
}

export function clearRecent() {
  save({ ...state, recent: [] })
}

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** A day counts toward the streak when the daily workbook AND a conjugation lesson are done. */
export function qualifies(day: DayLog | undefined): boolean {
  return !!day?.wb?.done && !!day.conj
}

/** Record today's conjugation practice (a finished worksheet or a quiz at 80%+). */
export function markConjDay() {
  const k = dayKey()
  const day = state.days[k] ?? { seconds: 0 }
  if (day.conj) return
  save({ ...state, days: { ...state.days, [k]: { ...day, conj: true } } })
}

export function streakStats(days: Record<string, DayLog>): { current: number; best: number; total: number } {
  const keys = Object.keys(days).filter((k) => qualifies(days[k])).sort()
  const total = keys.length
  // best run of consecutive days
  let best = 0
  let run = 0
  let prev: Date | null = null
  for (const k of keys) {
    const d = new Date(`${k}T12:00:00`)
    run = prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  // current run: today if it's done, otherwise counting back from yesterday (today is still open)
  let current = 0
  const cursor = new Date()
  if (!qualifies(days[dayKey(cursor)])) cursor.setDate(cursor.getDate() - 1)
  while (qualifies(days[dayKey(cursor)])) {
    current++
    cursor.setDate(cursor.getDate() - 1)
  }
  return { current, best, total }
}

export function addActiveSeconds(n: number) {
  const k = dayKey()
  const day = state.days[k] ?? { seconds: 0 }
  save({ ...state, days: { ...state.days, [k]: { ...day, seconds: day.seconds + n } } })
}

export function saveWorkbook(date: string, wb: WorkbookState, xpBonus = 0) {
  const day = state.days[date] ?? { seconds: 0 }
  save({ ...state, xp: state.xp + xpBonus, days: { ...state.days, [date]: { ...day, wb } } })
}

export function updateConj(unitId: string, patch: ConjProgress, xp = 0) {
  const cur = state.conj?.[unitId] ?? {}
  const next = { ...cur, ...patch }
  if (patch.quizBest !== undefined) next.quizBest = Math.max(patch.quizBest, cur.quizBest ?? 0)
  save({ ...state, xp: state.xp + xp, conj: { ...(state.conj ?? {}), [unitId]: next } })
  if (patch.sheet || (patch.quizBest ?? 0) >= 80) markConjDay()
}

/** A unit is complete when its quiz score reaches 80%. */
export function unitComplete(p: ConjProgress | undefined): boolean {
  return (p?.quizBest ?? 0) >= 80
}

export function addXp(points: number) {
  save({ ...state, xp: state.xp + points, streak: bumpStreak(state.streak) })
}

export function resetProgress() {
  save(empty)
}

export { Rating }
