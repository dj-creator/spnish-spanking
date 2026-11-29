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
}

const KEY = 'spnish-spanking:progress:v1'

const empty: Progress = { completed: {}, xp: 0, streak: { count: 0, lastDay: null }, cards: {}, videos: [], extra: {}, recent: [] }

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

export function addXp(points: number) {
  save({ ...state, xp: state.xp + points, streak: bumpStreak(state.streak) })
}

export function resetProgress() {
  save(empty)
}

export { Rating }
