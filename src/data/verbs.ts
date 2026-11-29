// Spanish verb conjugator, Mexican Spanish edition.
// Mexico uses "ustedes" for every plural "you", so there is no vosotros row.

export const persons = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'ellos / ustedes'] as const

export type TenseId = 'presente' | 'progresivo' | 'preterito' | 'imperfecto' | 'perfecto' | 'futuro' | 'irA' | 'condicional' | 'subjuntivo'

export const tenses: { id: TenseId; name: string; en: string; tip: string }[] = [
  { id: 'presente', name: 'Presente', en: 'Present', tip: 'Things happening now or regularly: “Como tacos.” I eat tacos.' },
  { id: 'progresivo', name: 'Presente progresivo', en: 'Present progressive (am -ing)', tip: 'Happening right now: “Estoy comiendo.” I’m eating. Mexicans use it a lot.' },
  { id: 'preterito', name: 'Pretérito', en: 'Preterite (simple past)', tip: 'Finished actions: “Ayer comí tacos.” Yesterday I ate tacos.' },
  { id: 'imperfecto', name: 'Imperfecto', en: 'Imperfect (used to / was -ing)', tip: 'Background or habits in the past: “De niño comía tacos.” As a kid I used to eat tacos.' },
  { id: 'perfecto', name: 'Presente perfecto', en: 'Present perfect (have done)', tip: '“¿Ya has comido?” Have you eaten yet? In Mexico the pretérito is often used instead: “¿Ya comiste?”' },
  { id: 'irA', name: 'Futuro con “ir a”', en: 'Going to (near future)', tip: 'The everyday Mexican future: “Voy a comer.” I’m going to eat.' },
  { id: 'futuro', name: 'Futuro', en: 'Future', tip: 'Will do. In everyday Mexican Spanish “voy a + verb” is more common: “Voy a comer.”' },
  { id: 'condicional', name: 'Condicional', en: 'Conditional', tip: 'Would do: “¿Me podría ayudar?” Could you help me? (super polite in Mexico).' },
  { id: 'subjuntivo', name: 'Subjuntivo presente', en: 'Present subjunctive', tip: 'Wishes, doubts, requests: “Quiero que comas.” I want you to eat.' },
]

type StemChange = 'e>ie' | 'o>ue' | 'e>i' | 'u>ue'

export type VerbDef = {
  inf: string
  en: string
  stem?: StemChange
  /** Irregular yo form in the present (tengo, hago…). Also drives the subjunctive. */
  yo?: string
  /** Strong preterite stem (tuv-, hic-, dij-…) */
  pretStem?: string
  /** Irregular future/conditional stem (tendr-, har-…) */
  futStem?: string
  /** Full overrides per tense */
  forms?: Partial<Record<TenseId, string[]>>
  mx?: string
}

export const verbs: VerbDef[] = [
  { inf: 'ser', en: 'to be (permanent)', forms: {
      presente: ['soy', 'eres', 'es', 'somos', 'son'],
      preterito: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'],
      imperfecto: ['era', 'eras', 'era', 'éramos', 'eran'],
      subjuntivo: ['sea', 'seas', 'sea', 'seamos', 'sean'] } },
  { inf: 'estar', en: 'to be (location, feelings)', pretStem: 'estuv', forms: {
      presente: ['estoy', 'estás', 'está', 'estamos', 'están'],
      subjuntivo: ['esté', 'estés', 'esté', 'estemos', 'estén'] } },
  { inf: 'ir', en: 'to go', forms: {
      presente: ['voy', 'vas', 'va', 'vamos', 'van'],
      preterito: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'],
      imperfecto: ['iba', 'ibas', 'iba', 'íbamos', 'iban'],
      subjuntivo: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayan'] }, mx: '“¡Vámonos!” = Let’s go! “Voy a…” is the everyday future.' },
  { inf: 'tener', en: 'to have', stem: 'e>ie', yo: 'tengo', pretStem: 'tuv', futStem: 'tendr' },
  { inf: 'hacer', en: 'to do / to make', yo: 'hago', pretStem: 'hic', futStem: 'har' },
  { inf: 'poder', en: 'to be able to / can', stem: 'o>ue', pretStem: 'pud', futStem: 'podr' },
  { inf: 'querer', en: 'to want / to love', stem: 'e>ie', pretStem: 'quis', futStem: 'querr' },
  { inf: 'decir', en: 'to say / to tell', stem: 'e>i', yo: 'digo', pretStem: 'dij', futStem: 'dir' },
  { inf: 'venir', en: 'to come', stem: 'e>ie', yo: 'vengo', pretStem: 'vin', futStem: 'vendr' },
  { inf: 'saber', en: 'to know (facts)', yo: 'sé', pretStem: 'sup', futStem: 'sabr', forms: {
      subjuntivo: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepan'] } },
  { inf: 'poner', en: 'to put', yo: 'pongo', pretStem: 'pus', futStem: 'pondr' },
  { inf: 'salir', en: 'to go out / to leave', yo: 'salgo', futStem: 'saldr' },
  { inf: 'dar', en: 'to give', forms: {
      presente: ['doy', 'das', 'da', 'damos', 'dan'],
      preterito: ['di', 'diste', 'dio', 'dimos', 'dieron'],
      subjuntivo: ['dé', 'des', 'dé', 'demos', 'den'] }, mx: '“¿Me da…?” is how you order: “¿Me da dos tacos?”' },
  { inf: 'ver', en: 'to see / to watch', forms: {
      presente: ['veo', 'ves', 've', 'vemos', 'ven'],
      preterito: ['vi', 'viste', 'vio', 'vimos', 'vieron'],
      imperfecto: ['veía', 'veías', 'veía', 'veíamos', 'veían'] } },
  { inf: 'traer', en: 'to bring', yo: 'traigo', pretStem: 'traj' },
  { inf: 'conocer', en: 'to know (people, places)', yo: 'conozco' },
  { inf: 'haber', en: 'to have (auxiliary) / there is', futStem: 'habr', forms: {
      presente: ['he', 'has', 'ha', 'hemos', 'han'],
      preterito: ['hube', 'hubiste', 'hubo', 'hubimos', 'hubieron'],
      subjuntivo: ['haya', 'hayas', 'haya', 'hayamos', 'hayan'] }, mx: '“Hay” = there is / there are.' },
  { inf: 'hablar', en: 'to speak / to talk' },
  { inf: 'comer', en: 'to eat' },
  { inf: 'vivir', en: 'to live' },
  { inf: 'platicar', en: 'to chat', mx: 'The Mexican way to say “to chat”.' },
  { inf: 'chambear', en: 'to work (slang)', mx: 'Mexican slang from “chamba” (job).' },
  { inf: 'trabajar', en: 'to work' },
  { inf: 'estudiar', en: 'to study' },
  { inf: 'tomar', en: 'to take / to drink' },
  { inf: 'manejar', en: 'to drive', mx: 'Mexico says “manejar”; Spain says “conducir”.' },
  { inf: 'rentar', en: 'to rent', mx: 'Common in Mexico (Spain prefers “alquilar”).' },
  { inf: 'buscar', en: 'to look for' },
  { inf: 'llegar', en: 'to arrive' },
  { inf: 'pagar', en: 'to pay' },
  { inf: 'empezar', en: 'to begin', stem: 'e>ie' },
  { inf: 'pensar', en: 'to think', stem: 'e>ie' },
  { inf: 'entender', en: 'to understand', stem: 'e>ie' },
  { inf: 'volver', en: 'to return / to come back', stem: 'o>ue' },
  { inf: 'dormir', en: 'to sleep', stem: 'o>ue' },
  { inf: 'pedir', en: 'to ask for / to order', stem: 'e>i', mx: 'Use for ordering food: “Voy a pedir unos tacos.”' },
  { inf: 'jugar', en: 'to play', stem: 'u>ue' },
  { inf: 'escribir', en: 'to write' },
  { inf: 'leer', en: 'to read' },
  { inf: 'aprender', en: 'to learn' },
  { inf: 'bailar', en: 'to dance' },
  { inf: 'cocinar', en: 'to cook' },
  { inf: 'comprar', en: 'to buy' },
  { inf: 'necesitar', en: 'to need' },
  { inf: 'beber', en: 'to drink', mx: 'Everyday Mexican Spanish usually says “tomar” for drinking.' },
  { inf: 'abrir', en: 'to open' },
  { inf: 'correr', en: 'to run' },
  { inf: 'vender', en: 'to sell' },
  { inf: 'subir', en: 'to go up / to get on', mx: '“Subirse al camión” = to get on the bus.' },
  { inf: 'esperar', en: 'to wait / to hope' },
  { inf: 'viajar', en: 'to travel' },
]

const ENDINGS = {
  ar: {
    presente: ['o', 'as', 'a', 'amos', 'an'],
    preterito: ['é', 'aste', 'ó', 'amos', 'aron'],
    imperfecto: ['aba', 'abas', 'aba', 'ábamos', 'aban'],
    subjuntivo: ['e', 'es', 'e', 'emos', 'en'],
  },
  er: {
    presente: ['o', 'es', 'e', 'emos', 'en'],
    preterito: ['í', 'iste', 'ió', 'imos', 'ieron'],
    imperfecto: ['ía', 'ías', 'ía', 'íamos', 'ían'],
    subjuntivo: ['a', 'as', 'a', 'amos', 'an'],
  },
  ir: {
    presente: ['o', 'es', 'e', 'imos', 'en'],
    preterito: ['í', 'iste', 'ió', 'imos', 'ieron'],
    imperfecto: ['ía', 'ías', 'ía', 'íamos', 'ían'],
    subjuntivo: ['a', 'as', 'a', 'amos', 'an'],
  },
} as const

const FUT = ['é', 'ás', 'á', 'emos', 'án']
const COND = ['ía', 'ías', 'ía', 'íamos', 'ían']

/** Replace the last occurrence of `from` in the stem with `to`. */
function changeStem(stem: string, from: string, to: string): string {
  const i = stem.lastIndexOf(from)
  if (i < 0) return stem
  return stem.slice(0, i) + to + stem.slice(i + from.length)
}

function strongStem(stem: string, change: StemChange): string {
  const [from, to] = change.split('>')
  return changeStem(stem, from, to)
}

/** The weak change used by -ir stem-changers in preterite 3rd person and subjunctive nosotros. */
function weakStem(stem: string, change: StemChange): string {
  if (change === 'e>ie' || change === 'e>i') return changeStem(stem, 'e', 'i')
  if (change === 'o>ue') return changeStem(stem, 'o', 'u')
  return stem
}

/** -car/-gar/-zar spelling changes before e */
function spellBeforeE(stem: string): string {
  if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu'
  if (stem.endsWith('g')) return stem.slice(0, -1) + 'gu'
  if (stem.endsWith('z')) return stem.slice(0, -1) + 'c'
  return stem
}

// Past participles that don't follow -ado / -ido.
const IRREGULAR_PARTICIPLES: Record<string, string> = {
  hacer: 'hecho', decir: 'dicho', ver: 'visto', poner: 'puesto', escribir: 'escrito', volver: 'vuelto',
  abrir: 'abierto', romper: 'roto', morir: 'muerto', cubrir: 'cubierto', resolver: 'resuelto', devolver: 'devuelto',
}

/** Past participle: hablado, comido, vivido (hecho, dicho… for irregular verbs). */
export function participle(v: VerbDef): string {
  const inf = v.inf
  if (IRREGULAR_PARTICIPLES[inf]) return IRREGULAR_PARTICIPLES[inf]
  const stem = inf.slice(0, -2)
  if (inf.endsWith('ar')) return stem + 'ado'
  // leer -> leído, traer -> traído (accent when the stem ends in a vowel)
  return /[aeo]$/.test(stem) ? stem + 'ído' : stem + 'ido'
}

/** Gerund: hablando, comiendo, viviendo (pidiendo, durmiendo, leyendo…). */
export function gerund(v: VerbDef): string {
  const inf = v.inf
  const special: Record<string, string> = { ir: 'yendo', poder: 'pudiendo', decir: 'diciendo', venir: 'viniendo', ser: 'siendo', ver: 'viendo' }
  if (special[inf]) return special[inf]
  const type = inf.slice(-2)
  let stem = inf.slice(0, -2)
  if (type === 'ar') return stem + 'ando'
  if (/[aeou]$/.test(stem)) return stem + 'yendo' // leer -> leyendo, traer -> trayendo
  if (type === 'ir' && v.stem) stem = weakStem(stem, v.stem) // pedir -> pidiendo, dormir -> durmiendo
  return stem + 'iendo'
}

const ESTAR = ['estoy', 'estás', 'está', 'estamos', 'están']
const HABER = ['he', 'has', 'ha', 'hemos', 'han']
const IR = ['voy a', 'vas a', 'va a', 'vamos a', 'van a']

export function conjugate(v: VerbDef, tense: TenseId): string[] {
  if (tense === 'progresivo') return ESTAR.map((a) => `${a} ${gerund(v)}`)
  if (tense === 'perfecto') return HABER.map((a) => `${a} ${participle(v)}`)
  if (tense === 'irA') return IR.map((a) => `${a} ${v.inf}`)
  const override = v.forms?.[tense]
  if (override) return override

  const inf = v.inf
  const type = inf.slice(-2) as 'ar' | 'er' | 'ir'
  const stem = inf.slice(0, -2)
  const E = ENDINGS[type]

  switch (tense) {
    case 'presente': {
      return E.presente.map((end, i) => {
        if (i === 0 && v.yo) return v.yo
        const s = v.stem && i !== 3 ? strongStem(stem, v.stem) : stem
        return s + end
      })
    }
    case 'preterito': {
      if (v.pretStem) {
        const ps = v.pretStem
        const ellos = ps.endsWith('j') ? 'eron' : 'ieron'
        const el = inf === 'hacer' ? 'hizo' : ps + 'o'
        return [ps + 'e', ps + 'iste', el, ps + 'imos', ps + ellos]
      }
      const vowelStem = type !== 'ar' && /[aeo]$/.test(stem) // leer, creer
      return E.preterito.map((end, i) => {
        if (i === 0 && type === 'ar') return spellBeforeE(stem) + end
        let s = stem
        if (type === 'ir' && v.stem && (i === 2 || i === 4)) s = weakStem(stem, v.stem)
        if (vowelStem && i === 2) return s + 'yó'
        if (vowelStem && i === 4) return s + 'yeron'
        if (vowelStem && (i === 1 || i === 3)) return s + end.replace(/^i/, 'í')
        return s + end
      })
    }
    case 'imperfecto':
      return E.imperfecto.map((end) => stem + end)
    case 'futuro':
      return FUT.map((end) => (v.futStem ?? inf) + end)
    case 'condicional':
      return COND.map((end) => (v.futStem ?? inf) + end)
    case 'subjuntivo': {
      const yo = v.yo ?? conjugate({ ...v, forms: undefined }, 'presente')[0]
      let base = yo.endsWith('o') ? yo.slice(0, -1) : stem
      if (type === 'ar') base = spellBeforeE(base)
      return E.subjuntivo.map((end, i) => {
        if (i === 3) {
          // nosotros: no strong stem change; -ir verbs take the weak change
          let s = v.yo ? base : stem
          if (!v.yo && type === 'ar') s = spellBeforeE(stem)
          if (type === 'ir' && v.stem && !v.yo) s = weakStem(stem, v.stem)
          return s + end
        }
        return base + end
      })
    }
  }
}

export function findVerb(inf: string): VerbDef | undefined {
  const key = inf.trim().toLowerCase()
  return verbs.find((v) => v.inf === key)
}

/** Best-effort conjugation of any regular verb not in the list. */
export function guessVerb(inf: string): VerbDef | undefined {
  const key = inf.trim().toLowerCase()
  if (!/^[a-záéíóúñ]+(ar|er|ir)$/.test(key) || key.length < 3) return undefined
  return { inf: key, en: '(conjugated as a regular verb, may not be exact)' }
}
