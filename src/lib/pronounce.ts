// Spanish pronunciation helper, Mexican accent.
// Splits a word into syllables, finds the stressed one, and gives an English-friendly respelling.

const VOWELS = 'aeiouáéíóúü'

// Consonant pairs that stay together at the start of a syllable.
// "tl" is kept together in Mexico (a-tlas, Mazatlán, ná-huatl).
const ONSETS = new Set(['pl', 'pr', 'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'tr', 'kl', 'kr', 'tl'])

type Unit = { s: string; v: boolean }

function isVowelAt(w: string, i: number): boolean {
  const c = w[i]
  if (VOWELS.includes(c)) {
    // the u in "que/qui/gue/gui" is silent and belongs to the consonant
    if (c === 'u' && i > 0 && (w[i - 1] === 'q' || w[i - 1] === 'g') && 'eéií'.includes(w[i + 1] ?? '')) return false
    return true
  }
  // y is a vowel at the end of a word or before a consonant (hoy, muy, ley)
  if (c === 'y') return i === w.length - 1 || !VOWELS.includes(w[i + 1] ?? '')
  return false
}

function units(word: string): Unit[] {
  const w = word.toLowerCase()
  const out: Unit[] = []
  for (let i = 0; i < w.length; i++) {
    const two = w.slice(i, i + 2)
    if (two === 'ch' || two === 'll' || two === 'rr') {
      out.push({ s: two, v: false })
      i++
    } else if ((two === 'qu' || two === 'gu') && 'eéií'.includes(w[i + 2] ?? '')) {
      out.push({ s: two, v: false })
      i++
    } else {
      out.push({ s: w[i], v: isVowelAt(w, i) })
    }
  }
  return out
}

/** Can these two vowels share a syllable (a diphthong)? */
function joins(a: string, b: string): boolean {
  const weak = (c: string) => 'iuüy'.includes(c) // unaccented i/u only
  if ('íú'.includes(a) || 'íú'.includes(b)) return false // accented i/u breaks it: dí-a, ba-úl
  if (weak(a) && weak(b)) return a !== b // ui, iu
  return weak(a) || weak(b) // strong + strong is two syllables: le-er, ca-os
}

export function syllables(word: string): string[] {
  const u = units(word.replace(/[^a-záéíóúüñ]/gi, ''))
  if (!u.length) return []
  // group into nuclei
  const groups: { cons: string[]; nucleus: string }[] = []
  let cons: string[] = []
  for (let i = 0; i < u.length; i++) {
    if (!u[i].v) {
      cons.push(u[i].s)
      continue
    }
    const last = groups[groups.length - 1]
    if (last && cons.length === 0 && joins(last.nucleus.slice(-1), u[i].s)) {
      last.nucleus += u[i].s
    } else {
      groups.push({ cons, nucleus: u[i].s })
      cons = []
    }
  }
  const trailing = cons
  if (!groups.length) return [word]

  const sylls: string[] = []
  let carry = groups[0].cons.join('')
  for (let g = 0; g < groups.length; g++) {
    let syl = carry + groups[g].nucleus
    const next = groups[g + 1]
    if (!next) {
      syl += trailing.join('')
      sylls.push(syl)
      break
    }
    const c = next.cons
    let keep = 0 // how many consonants stay in this syllable
    if (c.length === 2) keep = ONSETS.has(c.join('')) ? 0 : 1
    else if (c.length === 3) keep = ONSETS.has(c.slice(1).join('')) ? 1 : 2
    else if (c.length >= 4) keep = 2
    syl += c.slice(0, keep).join('')
    carry = c.slice(keep).join('')
    sylls.push(syl)
  }
  return sylls
}

/** Index of the stressed syllable. */
export function stressIndex(word: string, sylls: string[]): number {
  const marked = sylls.findIndex((s) => /[áéíóú]/.test(s))
  if (marked >= 0) return marked
  if (sylls.length < 2) return 0
  const last = word.toLowerCase().replace(/[^a-záéíóúüñ]/g, '').slice(-1)
  return 'aeiouns'.includes(last) ? sylls.length - 2 : sylls.length - 1
}

const VOWEL_SOUND: Record<string, string> = { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo', y: 'ee' }
const DIPHTHONG: Record<string, string> = {
  ai: 'eye', ay: 'eye', ei: 'ay', ey: 'ay', oi: 'oy', oy: 'oy', au: 'ow', eu: 'eh-oo',
  ia: 'yah', ie: 'yeh', io: 'yoh', iu: 'yoo', ua: 'wah', ue: 'weh', ui: 'wee', uy: 'wee', uo: 'woh',
  üe: 'weh', üi: 'wee',
}

const TRIPHTHONG: Record<string, string> = { uey: 'way', üey: 'way', uay: 'wye', iai: 'yeye', iei: 'yay' }

function plain(s: string): string {
  return s.normalize('NFD').replace(/[́]/g, '').normalize('NFC')
}

/** English-friendly spelling of one syllable, Mexican accent. */
function respellSyllable(raw: string, isFirst: boolean, isLast: boolean, word: string): string {
  const s = plain(raw)
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const n = s[i + 1] ?? ''
    const two = c + n
    const three = two + (s[i + 2] ?? '')
    if (TRIPHTHONG[three]) {
      out += TRIPHTHONG[three]
      i += 2
      continue
    }
    if (DIPHTHONG[two] && VOWELS.includes(c) && 'aeiouüy'.includes(n)) {
      out += DIPHTHONG[two]
      i++
      continue
    }
    if (VOWEL_SOUND[c] && (c !== 'y' || !'aeiou'.includes(n))) {
      out += VOWEL_SOUND[c]
      continue
    }
    switch (c) {
      case 'c':
        if (n === 'h') { out += 'ch'; i++ }
        else if ('ei'.includes(n)) out += 's'
        else out += 'k'
        break
      case 'q': out += 'k'; if (n === 'u') i++; break
      case 'g':
        if (n === 'u' && 'ei'.includes(s[i + 2] ?? '')) { out += 'g'; i++ }
        else if ('ei'.includes(n)) out += 'h'
        else out += 'g'
        break
      case 'j': out += 'h'; break
      case 'h': break // silent
      case 'l':
        if (n === 'l') { out += 'y'; i++ } else out += 'l'
        break
      case 'r':
        if (n === 'r') { out += 'rr'; i++ }
        else if (isFirst && i === 0) out += 'rr' // r at the start of a word is rolled
        else out += 'r'
        break
      case 'ñ': out += 'ny'; break
      case 'v': out += 'b'; break
      case 'z': out += 's'; break
      case 'y': out += 'y'; break
      case 'x':
        // Mexican place names keep the old x = h sound (México, Oaxaca, Xalapa)
        out += /^(m[eé]xic|oaxac|xalap|texas)/i.test(word) ? 'h' : i === 0 && isFirst ? 's' : 'ks'
        break
      default: out += c
    }
  }
  void isLast
  return out
}

export type Pronunciation = {
  syllables: string[]
  stress: number
  respelling: string[]
  tips: string[]
}

export function pronounce(text: string): Pronunciation {
  const words = text.trim().split(/\s+/).filter((w) => /[a-záéíóúüñ]/i.test(w))
  const allSyl: string[] = []
  const resp: string[] = []
  let stress = 0
  const parts = words.map((w) => {
    const syl = syllables(w)
    const st = stressIndex(w, syl)
    return { w, syl, st }
  })
  parts.forEach((p, wi) => {
    p.syl.forEach((s, i) => {
      if (wi === parts.length - 1 && i === p.st) stress = allSyl.length
      allSyl.push(s)
      const r = respellSyllable(s, i === 0, i === p.syl.length - 1, p.w)
      resp.push(i === p.st && p.syl.length > 1 ? r.toUpperCase() : r)
    })
  })
  return { syllables: allSyl, stress, respelling: resp, tips: soundTips(text) }
}

function soundTips(text: string): string[] {
  const t = text.toLowerCase()
  const tips: string[] = []
  if (/rr|^r|\sr/.test(t)) tips.push('rr (or r at the start of a word) is a rolled r: flutter the tip of your tongue.')
  else if (/r/.test(t)) tips.push('A single r is a quick tap, like the tt in American “butter”.')
  if (/j|g[eéií]/.test(t)) tips.push('j (and g before e or i) is a breathy h, like a light “h” from the throat.')
  if (/h/.test(t.replace(/ch/g, ''))) tips.push('h is always silent.')
  if (/ll|y[aeiouáéíóú]/.test(t)) tips.push('ll and y sound like the y in “yes” in Mexico.')
  if (/ñ/.test(t)) tips.push('ñ sounds like the ny in “canyon”.')
  if (/z|c[eéií]/.test(t)) tips.push('In Mexico z, and c before e or i, sound like s (not “th” like in Spain).')
  if (/v/.test(t)) tips.push('v sounds just like b.')
  if (/d/.test(t)) tips.push('d between vowels is soft, close to the th in “this”.')
  if (/qu/.test(t)) tips.push('qu sounds like k; the u is silent.')
  if (/x/.test(t) && /m[eé]xic|oaxac/.test(t)) tips.push('x in México and Oaxaca sounds like a Spanish j (h).')
  return tips.slice(0, 3)
}
