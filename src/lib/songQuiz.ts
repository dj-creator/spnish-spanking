// Builds a short quiz from a song's lyrics.
import type { DictData } from './dictionary'

export type QuizQuestion =
  | { kind: 'blank'; before: string; after: string; line: string; answer: string; options: string[]; lemma?: string; meaning?: string }
  | { kind: 'meaning'; word: string; lemma: string; answer: string; options: string[]; line: string }
  | { kind: 'next'; line: string; answer: string; options: string[] }
  | { kind: 'translate'; line: string; answer: string; options: string[] }

const WORD = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function firstGloss(dict: DictData, lemma: string): string {
  const g = dict.words[lemma]?.s[0]?.d[0]?.[0] ?? ''
  return g.split(/[;(]/)[0].trim()
}

type Candidate = { word: string; lemma: string; line: string; index: number }

/** Words worth quizzing: in the dictionary, not tiny everyday words like "de" or "la". */
function candidates(lines: string[], dict: DictData): Candidate[] {
  const out: Candidate[] = []
  lines.forEach((line, li) => {
    for (const m of line.matchAll(WORD)) {
      const word = m[0]
      const lower = word.toLowerCase()
      const lemma = dict.words[lower] ? lower : dict.forms[lower]
      const entry = lemma ? dict.words[lemma] : undefined
      if (!lemma || !entry || word.length < 3 || entry.r < 80) continue
      if (!firstGloss(dict, lemma)) continue
      out.push({ word, lemma, line: lines[li], index: m.index ?? 0 })
    }
  })
  return out
}

function pickOptions(answer: string, pool: string[], n = 3): string[] {
  const others = shuffle([...new Set(pool.filter((p) => p && p.toLowerCase() !== answer.toLowerCase()))]).slice(0, n)
  return shuffle([answer, ...others])
}

export function buildSongQuiz(rawLines: string[], english: Record<string, string>, dict: DictData, count = 10): QuizQuestion[] {
  const lines = rawLines.map((l) => l.trim()).filter((l) => (l.match(WORD) ?? []).length >= 2)
  const unique = [...new Set(lines)]
  if (unique.length < 2) return []

  const cands = shuffle(candidates(unique, dict))
  const songWords = [...new Set(cands.map((c) => c.word.toLowerCase()))]
  const songGlosses = [...new Set(cands.map((c) => firstGloss(dict, c.lemma)))]
  const usedWords = new Set<string>()
  const usedLines = new Set<string>()
  const qs: QuizQuestion[] = []

  // Fill in the missing word.
  for (const c of cands) {
    if (qs.filter((q) => q.kind === 'blank').length >= 4) break
    if (usedWords.has(c.lemma) || usedLines.has(c.line)) continue
    const pool = songWords.length >= 4 ? songWords : [...songWords, 'casa', 'noche', 'corazón', 'cielo', 'amor', 'tiempo']
    qs.push({
      kind: 'blank',
      before: c.line.slice(0, c.index),
      after: c.line.slice(c.index + c.word.length),
      line: c.line,
      answer: c.word,
      options: pickOptions(c.word, pool.map((w) => (c.word[0] === c.word[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w))),
      lemma: c.lemma,
      meaning: firstGloss(dict, c.lemma),
    })
    usedWords.add(c.lemma)
    usedLines.add(c.line)
  }

  // What does this word mean?
  for (const c of cands) {
    if (qs.filter((q) => q.kind === 'meaning').length >= 3) break
    if (usedWords.has(c.lemma)) continue
    const answer = firstGloss(dict, c.lemma)
    const pool = songGlosses.length >= 4 ? songGlosses : [...songGlosses, 'heart', 'night', 'to sing', 'sky', 'love', 'time']
    qs.push({ kind: 'meaning', word: c.word, lemma: c.lemma, answer, options: pickOptions(answer, pool), line: c.line })
    usedWords.add(c.lemma)
  }

  // What comes next? (uses the song's order, so it helps memorize the song)
  if (unique.length >= 4) {
    const starts = shuffle(lines.slice(0, -1).map((_, i) => i)).slice(0, 2)
    for (const i of starts) {
      const answer = lines[i + 1]
      if (answer === lines[i]) continue
      qs.push({ kind: 'next', line: lines[i], answer, options: pickOptions(answer, unique.filter((l) => l !== lines[i])) })
    }
  }

  // Which English matches this line? (only lines already translated)
  const translated = unique.filter((l) => english[l])
  if (translated.length >= 4) {
    for (const line of shuffle(translated).slice(0, 2)) {
      const answer = english[line]
      qs.push({ kind: 'translate', line, answer, options: pickOptions(answer, translated.map((l) => english[l])) })
    }
  }

  return shuffle(qs).slice(0, count)
}
