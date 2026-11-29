// Loads the full Spanish-English dictionary (built by scripts/build_dictionary.py) on demand.

export type Sense = { p: string; g?: string; d: ([string] | [string, string])[] }
export type DictWord = { s: Sense[]; r: number; mx?: 1; x?: number[] }
export type Sentence = [es: string, en: string, tatoebaId: number]

export type DictData = {
  words: Record<string, DictWord>
  forms: Record<string, string>
  sentences: Sentence[]
  plain: Map<string, string[]> // accent-free spelling -> words
}

let loading: Promise<DictData> | null = null

export function plainText(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC')
}

export function loadDictionary(): Promise<DictData> {
  if (!loading) {
    const get = (f: string) =>
      fetch(`./dict/${f}`).then((r) => {
        if (!r.ok) throw new Error(`Could not load ${f}`)
        return r.json()
      })
    loading = Promise.all([get('words.json'), get('forms.json'), get('sentences.json')]).then(([words, forms, sentences]) => {
      const plain = new Map<string, string[]>()
      for (const w of Object.keys(words)) {
        const k = plainText(w)
        const list = plain.get(k)
        if (list) list.push(w)
        else plain.set(k, [w])
      }
      return { words, forms, sentences, plain }
    })
    loading.catch(() => {
      loading = null
    })
  }
  return loading
}

export type Hit = { word: string; via?: string; how: 'exact' | 'form' | 'english' | 'prefix' }

function cleanQuery(q: string): string {
  return q.toLowerCase().replace(/[¿?¡!.,;:"]/g, '').replace(/\s+/g, ' ').trim()
}

/** Find the best Spanish entries for a Spanish or English query. */
export function search(d: DictData, raw: string, limit = 12): Hit[] {
  const q = cleanQuery(raw)
  if (!q) return []
  const hits: Hit[] = []
  const seen = new Set<string>()
  const add = (h: Hit) => {
    if (!seen.has(h.word) && d.words[h.word]) {
      seen.add(h.word)
      hits.push(h)
    }
  }
  const byRank = (a: string, b: string) => d.words[a].r - d.words[b].r

  const spanish = [...(d.words[q] ? [q] : []), ...(d.plain.get(plainText(q)) ?? []).sort(byRank)]
  const en = englishMatches(d, q)
  // An English word that is also a rare Spanish word (house, car, cool): show the translation first.
  const englishFirst =
    /^[a-z' -]+$/.test(q) && en.length > 0 && spanish.length > 0 && d.words[en[0]].r < d.words[spanish[0]].r
  if (englishFirst) for (const w of en) add({ word: w, how: 'english' })
  // 1. Spanish word, exact or without accents (cancion -> canción)
  for (const w of spanish) add({ word: w, how: 'exact' })
  // 2. Conjugated or plural form (comí -> comer)
  const lemma = d.forms[q]
  if (lemma) add({ word: lemma, via: q, how: 'form' })
  // 3. English meaning (dog -> perro)
  for (const w of en) add({ word: w, how: 'english' })
  // 4. Spanish words that start with the query
  if (hits.length < limit && q.length >= 2) {
    const pq = plainText(q)
    const prefix: string[] = []
    for (const [k, ws] of d.plain) if (k.startsWith(pq) && k !== pq) prefix.push(...ws)
    for (const w of prefix.sort(byRank).slice(0, limit)) add({ word: w, how: 'prefix' })
  }
  return hits.slice(0, limit)
}

function englishMatches(d: DictData, q: string): string[] {
  if (q.length < 2) return []
  const term = q.replace(/^(to|the|a|an) /, '')
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(^|[\\s,;(])(to |the |a |an )?${esc}([\\s,;)]|$)`, 'i')
  const scored: [string, number][] = []
  for (const [w, e] of Object.entries(d.words)) {
    let best = 99
    let mexican = false
    e.s.forEach((s, si) =>
      s.d.forEach((g, gi) => {
        const text = g[0]
        if (!re.test(text)) return
        // A gloss that is exactly the term, in the word's main part of speech, is the best match.
        const whole = text.replace(/^(to|the|a|an) /i, '').toLowerCase().split(/[,;(]/)[0].trim() === term ? 0 : 2
        const score = si * 2 + whole + (gi >= 3 ? 1 : 0)
        if (score < best) {
          best = score
          mexican = !!g[1]?.includes('Mexico')
        }
      }),
    )
    // Among equally good matches the more common word wins; a Mexican meaning counts as more common.
    if (best < 99) scored.push([w, best * 5000 + Math.min(e.r, 30000) * (mexican ? 0.4 : 1) / 6])
  }
  return scored
    .sort((a, b) => a[1] - b[1])
    .slice(0, 10)
    .map(([w]) => w)
}

/** The forms of a word to highlight inside an example sentence. */
export function matchesWord(d: DictData, token: string, word: string): boolean {
  const t = token.toLowerCase()
  return t === word || d.forms[t] === word
}
