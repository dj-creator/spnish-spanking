// Answer checking that is forgiving about punctuation, case and (with a hint) accents.

export function normalize(s: string, keepAccents = true): string {
  let out = s.toLowerCase().replace(/[’']/g, "'")
  if (!keepAccents) out = out.normalize('NFD').replace(/[̀-ͯ]/g, '')
  return out
    .replace(/[¿?¡!.,;:"]/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Strip a leading article so "taco" matches "el taco" when asking English -> Spanish,
 *  and a leading subject pronoun, since Spanish usually drops it ("Me llamo Ana" = "Yo me llamo Ana"). */
function stripArticle(s: string): string {
  return s.replace(/^(el|la|los|las|un|una|the|a|an|to) /, '').replace(/^(yo|tu|tú|el|él|ella|usted|nosotros|nosotras|ustedes|ellos|ellas) /, '')
}

export type Verdict = 'correct' | 'accent' | 'wrong'

export function check(input: string, answers: string[]): Verdict {
  const exact = normalize(input)
  const loose = normalize(input, false)
  if (!exact) return 'wrong'
  for (const a of answers) {
    const na = normalize(a)
    if (na === exact || stripArticle(na) === stripArticle(exact)) return 'correct'
  }
  for (const a of answers) {
    const la = normalize(a, false)
    if (la === loose || stripArticle(la) === stripArticle(loose)) return 'accent'
  }
  return 'wrong'
}
