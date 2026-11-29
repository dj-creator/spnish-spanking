// Free English -> Mexican Spanish translation, no API key needed.
// 1. Hand-written Mexican phrasebook for everyday phrases.
// 2. MyMemory (free machine translation, called from the visitor's own browser, so each
//    visitor has their own daily allowance) asked for Mexican Spanish (es-MX).
// 3. A "Mexicanizer" that swaps Spain-only words for the ones used in Mexico,
//    and casual English slang for Mexican slang.

import { normalizeEnglish, phrasebook } from '../data/phrasebook'

export type FreeResult = {
  translation: string
  formal: string
  notes: string[]
  source: 'phrasebook' | 'machine'
}

type Swap = { from: RegExp; to: string; note: string }

// Keep the case of the first letter when swapping a word.
function keepCase(match: string, replacement: string): string {
  return match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase()
    ? replacement[0].toUpperCase() + replacement.slice(1)
    : replacement
}

const W = (words: string) => new RegExp(`(?<![\\p{L}])(${words})(?![\\p{L}])`, 'giu')

// Always applied: Spain Spanish -> Mexican Spanish.
const SPAIN_TO_MEXICO: Swap[] = [
  { from: W('coger'), to: 'agarrar', note: '“Coger” is vulgar in Mexico, so it’s “agarrar” (to grab) or “tomar” (to take).' },
  { from: W('coge'), to: 'agarra', note: '“Coger” is vulgar in Mexico, so it’s “agarrar”.' },
  { from: W('cojo'), to: 'agarro', note: '“Coger” is vulgar in Mexico, so it’s “agarrar”.' },
  { from: W('cogí'), to: 'agarré', note: '“Coger” is vulgar in Mexico, so it’s “agarrar”.' },
  { from: W('coches'), to: 'carros', note: 'Mexico says “carro” for car (“coche” is Spain).' },
  { from: W('coche'), to: 'carro', note: 'Mexico says “carro” for car (“coche” is Spain).' },
  { from: W('autobuses'), to: 'camiones', note: 'In Mexico a city bus is a “camión”.' },
  { from: W('autobús|autobus'), to: 'camión', note: 'In Mexico a city bus is a “camión”.' },
  { from: W('ordenadores'), to: 'computadoras', note: 'Mexico says “computadora” (Spain says “ordenador”).' },
  { from: W('ordenador'), to: 'computadora', note: 'Mexico says “computadora” (Spain says “ordenador”).' },
  { from: W('teléfono móvil|móvil'), to: 'celular', note: 'Mexico says “celular” for a cell phone.' },
  { from: W('zumo'), to: 'jugo', note: 'Mexico says “jugo” for juice (“zumo” is Spain).' },
  { from: W('patatas'), to: 'papas', note: 'Mexico says “papas” for potatoes.' },
  { from: W('patata'), to: 'papa', note: 'Mexico says “papa” for potato.' },
  { from: W('gafas'), to: 'lentes', note: 'Mexico says “lentes” for glasses.' },
  { from: W('pajita'), to: 'popote', note: 'Mexico says “popote” for a drinking straw.' },
  { from: W('melocotón'), to: 'durazno', note: 'Mexico says “durazno” for peach.' },
  { from: W('gambas'), to: 'camarones', note: 'Mexico says “camarones” for shrimp.' },
  { from: W('enfadado'), to: 'enojado', note: 'Mexico says “enojado” for angry.' },
  { from: W('enfadada'), to: 'enojada', note: 'Mexico says “enojada” for angry.' },
  { from: W('aparcar'), to: 'estacionar', note: 'Mexico says “estacionar” for to park.' },
  { from: W('aparcamiento'), to: 'estacionamiento', note: 'Mexico says “estacionamiento” for a parking lot.' },
  { from: W('alquilar'), to: 'rentar', note: 'Mexico usually says “rentar” for to rent.' },
  { from: W('conducir'), to: 'manejar', note: 'Mexico says “manejar” for to drive (“conducir” is Spain).' },
  { from: W('conduzco'), to: 'manejo', note: 'Mexico says “manejar” for to drive.' },
  { from: W('conduces'), to: 'manejas', note: 'Mexico says “manejar” for to drive.' },
  { from: W('conduce'), to: 'maneja', note: 'Mexico says “manejar” for to drive.' },
  { from: W('conducen'), to: 'manejan', note: 'Mexico says “manejar” for to drive.' },
  { from: W('vosotros|vosotras'), to: 'ustedes', note: 'Mexico uses “ustedes” for every plural “you”.' },
  { from: W('vale'), to: 'sale', note: '“Sale” or “va” is the Mexican “OK” (“vale” is Spain).' },
  { from: W('guay'), to: 'padre', note: '“Padre” or “chido” means cool in Mexico (“guay” is Spain).' },
  { from: W('tío'), to: 'güey', note: '“Güey” is the Mexican “dude” (“tío” is Spain).' },
  { from: W('chaval'), to: 'chavo', note: 'Mexico says “chavo” for a kid / young guy.' },
]

// Applied only when the English was casual and used these words.
const CASUAL: { en: RegExp; from: RegExp; to: string; note: string }[] = [
  { en: /\b(dude|bro|man)\b/i, from: W('amigo|hermano|hombre|colega|viejo|tipo|compañero'), to: 'güey', note: '“Güey” is the Mexican “dude”. Only use it with friends.' },
  { en: /\bwhat'?s up\b|\bsup\b/i, from: /¿?\s*(qué pasa|qué tal|qué hay de nuevo|qué hay|qué sucede|qué hubo)(?![\p{L}])/iu, to: '¿Qué onda', note: '“¿Qué onda?” is the Mexican “what’s up?”.' },
  { en: /\b(cool|awesome)\b/i, from: W('genial|increíble|impresionante|estupendo|fresco|chulo'), to: 'padre', note: '“Padre” means cool in Mexico. “Chido” works too.' },
  { en: /\bright now\b|\bin a (minute|sec|second)\b/i, from: W('ahora mismo|en este momento|en un minuto|en un segundo'), to: 'ahorita', note: '“Ahorita” is the Mexican “right now / in a bit”.' },
  { en: /\b(no way)\b/i, from: W('de ninguna manera|de ninguna forma|ni hablar'), to: '¡no manches!', note: '“¡No manches!” is the friendly Mexican “no way!”.' },
]

// Spain's vosotros verb forms -> the ustedes forms Mexico uses.
const VOSOTROS_IRREGULAR: Record<string, string> = {
  sois: 'son', estáis: 'están', vais: 'van', habéis: 'han', tenéis: 'tienen', queréis: 'quieren', podéis: 'pueden',
  hacéis: 'hacen', sabéis: 'saben', decís: 'dicen', venís: 'vienen', pensáis: 'piensan', preferís: 'prefieren',
  entendéis: 'entienden', volvéis: 'vuelven', dormís: 'duermen', pedís: 'piden', jugáis: 'juegan', empezáis: 'empiezan',
  podríais: 'podrían', queríais: 'querían', erais: 'eran', ibais: 'iban', fuisteis: 'fueron', estuvisteis: 'estuvieron',
  tuvisteis: 'tuvieron', hicisteis: 'hicieron', dijisteis: 'dijeron', vinisteis: 'vinieron', pudisteis: 'pudieron',
}

function vosotrosToUstedes(s: string): string {
  return s.replace(/(?<![\p{L}])(\p{L}+?)(áis|éis|ís|asteis|isteis|abais|íais|aréis|eréis|iréis|aríais|eríais|iríais)(?![\p{L}])/giu, (m, stem: string, end: string) => {
    const lower = m.toLowerCase()
    if (VOSOTROS_IRREGULAR[lower]) return keepCase(m, VOSOTROS_IRREGULAR[lower])
    if (stem.length < 2 || /^(pa|ma|país|maíz|anís)$/i.test(m)) return m // país, maíz… are not verbs
    const map: Record<string, string> = {
      áis: 'an', éis: 'en', ís: 'en', asteis: 'aron', isteis: 'ieron', abais: 'aban', íais: 'ían',
      aréis: 'arán', eréis: 'erán', iréis: 'irán', aríais: 'arían', eríais: 'erían', iríais: 'irían',
    }
    return stem + map[end.toLowerCase()]
  })
}

function cleanEnglish(s: string) {
  return s.replace(/[’‘`]/g, "'").trim()
}

function mexicanize(es: string, en: string): { text: string; notes: string[] } {
  let text = es
  const notes = new Set<string>()
  const casualEnglish = /\b(dude|bro|gonna|wanna|gotta|yeah|yep|nope|cool|awesome|sup|what'?s up|hey|lol)\b/i.test(en)
  if (casualEnglish) {
    for (const c of CASUAL) {
      if (!c.en.test(en)) continue
      const before = text
      text = text.replace(c.from, (m) => keepCase(m.trim(), c.to))
      if (text !== before) notes.add(c.note)
    }
  }
  // Swap Spain-only words, but leave “vale la pena” (it's worth it) alone.
  let out = text.replace(/(v)(ale la pena)/giu, '$1\uE000$2')
  for (const s of SPAIN_TO_MEXICO) {
    const before = out
    out = out.replace(s.from, (m) => keepCase(m, s.to))
    if (out !== before) notes.add(s.note)
  }
  const before = out
  out = vosotrosToUstedes(out)
  if (out !== before) notes.add('Mexico uses “ustedes” for every plural “you”, never Spain’s “vosotros” forms.')
  text = out.replace(/\uE000/g, '')
  if (/(?<![\p{L}])(os|vuestr[oa]s?)(?![\p{L}])/iu.test(text)) notes.add('Some Spain-only “vosotros” words are left. In Mexico you would say “les/los” and “su”.')
  return { text, notes: [...notes] }
}

function decodeEntities(s: string): string {
  const el = document.createElement('textarea')
  el.innerHTML = s
  return el.value
}

async function machineTranslate(text: string, pair: 'en|es-MX' | 'es-MX|en' = 'en|es-MX'): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`
  let data: { responseData?: { translatedText?: string }; responseStatus?: number | string; quotaFinished?: boolean } | null = null
  try {
    const r = await fetch(url)
    data = await r.json()
  } catch {
    // Direct call blocked (network or browser): go through our own server if this copy of the site has one.
    const r = await fetch(`./api/free-translate?q=${encodeURIComponent(text)}&pair=${encodeURIComponent(pair)}`).catch(() => null)
    if (!r || !r.ok) throw new Error('Could not reach the free translator. Check your internet connection and try again.')
    data = await r.json()
  }
  const out = data?.responseData?.translatedText ?? ''
  if (data?.quotaFinished || /MYMEMORY WARNING/i.test(out)) {
    throw new Error('You’ve used today’s free translations on this device. They reset tomorrow.')
  }
  if (Number(data?.responseStatus) !== 200 || !out) {
    throw new Error('The free translator couldn’t translate that. Try shorter or simpler wording.')
  }
  return decodeEntities(out)
}

export async function freeTranslate(input: string): Promise<FreeResult> {
  const en = cleanEnglish(input)
  const key = normalizeEnglish(en)
  const hit = phrasebook.get(key)
  if (hit) {
    return { translation: hit.es, formal: hit.formal ?? '', notes: hit.note ? [hit.note] : [], source: 'phrasebook' }
  }
  const raw = await machineTranslate(en)
  // Machine translation sometimes echoes all caps; match the English casing.
  const fixedCase = raw === raw.toUpperCase() && en !== en.toUpperCase() ? raw.charAt(0) + raw.slice(1).toLowerCase() : raw
  const { text, notes } = mexicanize(fixedCase, en)
  return { translation: text, formal: '', notes, source: 'machine' }
}

/** Spanish -> English, used for song lyrics. */
export async function toEnglish(es: string): Promise<string> {
  return machineTranslate(es.trim(), 'es-MX|en')
}

// Exposed for tests.
export const _internal = { mexicanize }
