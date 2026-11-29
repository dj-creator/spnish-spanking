// Production server for Railway: serves the built site and the translator API.
import express from 'express'
import compression from 'compression'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

const here = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(here, '..', 'dist')
const PORT = Number(process.env.PORT ?? 3000)
const MAX_CHARS = 600
const HOURLY_LIMIT = Number(process.env.TRANSLATE_HOURLY_LIMIT ?? 40) // per visitor

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', true)
app.use(compression())
app.use(express.json({ limit: '10kb' }))

// ---------- Translator ----------
const Translation = z.object({
  translation: z.string().describe('The natural Mexican Spanish version'),
  formal: z.string().describe('The same thing said politely with usted, or an empty string if it would be identical'),
  literal: z.string().describe('A word-for-word English gloss of the Spanish, so a learner sees how it is built'),
  notes: z
    .array(z.string())
    .describe('1 to 3 short notes for a learner: Mexican word choices, slang, grammar worth noticing'),
  words: z
    .array(z.object({ es: z.string(), en: z.string() }))
    .describe('Key words from the translation with their meaning, at most 6'),
})

const SYSTEM = `You translate English into Spanish the way people actually speak in Mexico (central Mexico / CDMX), for an English speaker learning Mexican Spanish.

How to translate:
- Sound like a real Mexican speaker, not a textbook. Use everyday Mexican vocabulary: carro, camión (bus), celular, platicar, ahorita, padre/chido (cool), lana (money), chamba (work), ¿mande?, ándale, órale, jitomate, popote, cuate, güey (only when the English is very casual, like "dude").
- Match the English tone. Casual English gets casual tú Spanish with natural Mexican slang where it fits; neutral or polite English stays neutral. Do not add slang the English doesn't call for, and never make it cruder than the English.
- Use ustedes for every plural "you". Never use vosotros or Spain-only words (coche is fine but carro is more Mexican; ordenador -> computadora; zumo -> jugo; móvil -> celular; vale -> sale / va / ok).
- Translate meaning, not word order. Idioms become the Mexican idiom when one exists.
- If the input is a single word, give the most common Mexican word for it, with the article for nouns.
- If the input is already Spanish, return it improved to sound natural in Mexico.
- Keep names, numbers and emojis as they are.

The "formal" field: the polite usted version when the main translation uses tú or slang; otherwise an empty string.
Notes are short (one sentence each), written in plain English for a beginner.`

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null

// Simple per-visitor rate limit so a public link can't run up the bill.
const hits = new Map<string, number[]>()
function allowed(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000)
  if (recent.length >= HOURLY_LIMIT) {
    hits.set(ip, recent)
    return false
  }
  recent.push(now)
  hits.set(ip, recent)
  return true
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, translator: !!client })
})

app.post('/api/translate', async (req, res) => {
  if (!client) {
    res.status(503).json({ error: 'The translator is not set up yet: the site owner needs to add an Anthropic API key on Railway.' })
    return
  }
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : ''
  if (!text) {
    res.status(400).json({ error: 'Type something in English to translate.' })
    return
  }
  if (text.length > MAX_CHARS) {
    res.status(400).json({ error: `That is a bit long. Keep it under ${MAX_CHARS} characters.` })
    return
  }
  if (!allowed(req.ip ?? 'unknown')) {
    res.status(429).json({ error: 'You have translated a lot this hour. Take a break and try again in a little while.' })
    return
  }

  try {
    const response = await client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: zodOutputFormat(Translation) },
      system: SYSTEM,
      messages: [{ role: 'user', content: `Translate into Mexican Spanish:\n\n${text}` }],
    })
    if (response.stop_reason === 'refusal') {
      res.status(422).json({ error: 'That one could not be translated. Try different wording.' })
      return
    }
    if (!response.parsed_output) {
      res.status(502).json({ error: 'The translation came back incomplete. Please try again.' })
      return
    }
    res.json(response.parsed_output)
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      console.error('Translator: invalid ANTHROPIC_API_KEY')
      res.status(503).json({ error: 'The translator key is not working. The site owner needs to check it on Railway.' })
    } else if (err instanceof Anthropic.RateLimitError) {
      res.status(503).json({ error: 'The translator is busy right now. Try again in a minute.' })
    } else if (err instanceof Anthropic.APIError) {
      console.error(`Translator: API error ${err.status}`, err.message)
      res.status(502).json({ error: 'The translator had a problem. Please try again.' })
    } else {
      console.error('Translator: unexpected error', err)
      res.status(500).json({ error: 'Something went wrong. Please try again.' })
    }
  }
})

// Backup path for the free translator, used only when a browser can't call MyMemory directly.
app.get('/api/free-translate', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 500) : ''
  if (!q) {
    res.status(400).json({ error: 'Nothing to translate.' })
    return
  }
  if (!allowed(`free:${req.ip ?? 'unknown'}`)) {
    res.status(429).json({ responseStatus: 429, responseData: { translatedText: '' } })
    return
  }
  try {
    const pair = req.query.pair === 'es-MX|en' ? 'es-MX|en' : 'en|es-MX'
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${encodeURIComponent(pair)}`)
    res.status(r.ok ? 200 : 502).json(await r.json())
  } catch {
    res.status(502).json({ error: 'The free translator could not be reached.' })
  }
})

// Backup path for lyrics (LRCLIB), used only when a browser can't call it directly.
app.get('/api/lyrics/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : ''
  if (!q) {
    res.status(400).json([])
    return
  }
  try {
    const r = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, { headers: { 'User-Agent': 'spnish-spanking (learning site)' } })
    res.status(r.ok ? 200 : 502).json(await r.json())
  } catch {
    res.status(502).json([])
  }
})
app.get('/api/lyrics/get/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) {
    res.status(400).json({})
    return
  }
  try {
    const r = await fetch(`https://lrclib.net/api/get/${id}`, { headers: { 'User-Agent': 'spnish-spanking (learning site)' } })
    res.status(r.ok ? 200 : r.status).json(await r.json())
  } catch {
    res.status(502).json({})
  }
})

// ---------- Site ----------
app.use(express.static(DIST, { maxAge: '1h', index: 'index.html' }))
app.get('*', (_req, res) => res.sendFile(path.join(DIST, 'index.html')))

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Listening on port ${PORT}. Translator ${client ? 'ready' : 'off (no ANTHROPIC_API_KEY)'}.`)
})
