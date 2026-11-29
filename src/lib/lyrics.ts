// Synced song lyrics from LRCLIB (https://lrclib.net), a free, open lyrics database.

export type LyricsResult = {
  id: number
  trackName: string
  artistName: string
  albumName?: string
  duration?: number
  instrumental?: boolean
  plainLyrics?: string | null
  syncedLyrics?: string | null
}

export type Line = { time: number; text: string }

async function getJson<T>(direct: string, backup: string): Promise<T> {
  try {
    const r = await fetch(direct)
    if (!r.ok) throw new Error(String(r.status))
    return (await r.json()) as T
  } catch {
    const r = await fetch(backup).catch(() => null)
    if (!r || !r.ok) throw new Error('Lyrics could not be loaded. Check your connection and try again.')
    return (await r.json()) as T
  }
}

export async function searchLyrics(q: string): Promise<LyricsResult[]> {
  const list = await getJson<LyricsResult[]>(
    `https://lrclib.net/api/search?q=${encodeURIComponent(q)}`,
    `./api/lyrics/search?q=${encodeURIComponent(q)}`,
  )
  // Synced lyrics first: those are the ones you can follow along with.
  return list
    .filter((r) => !r.instrumental && (r.syncedLyrics || r.plainLyrics))
    .sort((a, b) => Number(!!b.syncedLyrics) - Number(!!a.syncedLyrics))
    .slice(0, 20)
}

export function getLyrics(id: number): Promise<LyricsResult> {
  return getJson<LyricsResult>(`https://lrclib.net/api/get/${id}`, `./api/lyrics/get/${id}`)
}

/** Parse LRC text: "[01:23.45] line". A line can carry several timestamps. */
export function parseLrc(lrc: string): Line[] {
  const out: Line[] = []
  for (const raw of lrc.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)]
    if (!stamps.length) continue
    const text = raw.replace(/\[[^\]]*\]/g, '').trim()
    for (const m of stamps) {
      const frac = m[3] ? Number(m[3]) / 10 ** m[3].length : 0
      out.push({ time: Number(m[1]) * 60 + Number(m[2]) + frac, text })
    }
  }
  return out.sort((a, b) => a.time - b.time)
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}
