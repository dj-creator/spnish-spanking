import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatTime, getLyrics, parseLrc, searchLyrics, type Line, type LyricsResult } from '../lib/lyrics'
import { loadYouTubeApi, parseYouTubeId, type YTPlayer } from '../lib/youtube'
import { toEnglish } from '../lib/freeTranslate'
import { loadDictionary, type DictData } from '../lib/dictionary'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'

// Artists to get started (Mexican and Mexico-loved). Search only: the lyrics come from LRCLIB.
const STARTERS = ['Natalia Lafourcade', 'Juan Gabriel', 'Café Tacvba', 'Vicente Fernández', 'Maná', 'Luis Miguel', 'Carin León', 'Julieta Venegas', 'Los Ángeles Azules', 'Selena']

type Saved = { id: number; title: string; artist: string; videoId?: string; offset: number }
const SAVED_KEY = 'spnish-spanking:songs:v1'

function loadSaved(): Saved[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]')
  } catch {
    return []
  }
}
function storeSaved(list: Saved[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list))
  } catch {
    /* storage unavailable */
  }
}
function upsertSaved(song: Saved) {
  const list = [song, ...loadSaved().filter((s) => s.id !== song.id)].slice(0, 30)
  storeSaved(list)
}

export default function Songs() {
  const { id } = useParams()
  return id ? <SongPlayer key={id} id={Number(id)} /> : <SongSearch />
}

/* ---------------- Search ---------------- */

function SongSearch() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [results, setResults] = useState<LyricsResult[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const saved = useMemo(loadSaved, [])

  async function run(query: string) {
    const term = query.trim()
    if (!term) return
    setQ(term)
    setLoading(true)
    setError('')
    try {
      setResults(await searchLyrics(term))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lyrics could not be loaded.')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="songs">
      <h1>Canciones</h1>
      <p className="muted">Learn with music: search a song in Spanish, add its YouTube video, and the lyrics light up line by line as it plays.</p>

      <form
        className="dict-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          run(q)
        }}
      >
        <input
          className="search"
          type="search"
          id="song-q"
          placeholder="Busca una canción o artista…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search for a song or artist"
        />
        <button className="btn btn-primary" type="submit" disabled={!q.trim() || loading}>
          {loading ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {error && <p className="card error">{error}</p>}

      {results && results.length === 0 && <p className="card">No lyrics found for “{q}”. Try the song title plus the artist.</p>}

      {results && results.length > 0 && (
        <ul className="song-list">
          {results.map((r) => (
            <li key={r.id}>
              <button className="song-row" onClick={() => navigate(`/canciones/${r.id}`)}>
                <span className="song-icon" aria-hidden="true">🎵</span>
                <span className="song-meta">
                  <strong>{r.trackName}</strong>
                  <span className="muted">
                    {r.artistName}
                    {r.duration ? ` · ${formatTime(r.duration)}` : ''}
                  </span>
                </span>
                <span className={`sync-pill ${r.syncedLyrics ? 'on' : ''}`}>{r.syncedLyrics ? 'Sincronizada' : 'Solo letra'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!results && !loading && (
        <div className="dict-start">
          {saved.length > 0 && (
            <section>
              <h2 className="small-head">Tus canciones</h2>
              <ul className="song-list">
                {saved.map((s) => (
                  <li key={s.id}>
                    <Link className="song-row" to={`/canciones/${s.id}`}>
                      <span className="song-icon" aria-hidden="true">{s.videoId ? '▶️' : '🎵'}</span>
                      <span className="song-meta">
                        <strong>{s.title}</strong>
                        <span className="muted">{s.artist}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2 className="small-head">Artistas para empezar</h2>
            <ul className="word-chips">
              {STARTERS.map((a) => (
                <li key={a}>
                  <button className="word-chip" onClick={() => run(a)}>
                    {a}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <p className="credits">
        Lyrics from <a href="https://lrclib.net" target="_blank" rel="noreferrer">LRCLIB</a>, an open lyrics database. Music plays from YouTube.
      </p>
    </div>
  )
}

/* ---------------- Player ---------------- */

function SongPlayer({ id }: { id: number }) {
  const [song, setSong] = useState<LyricsResult | null>(null)
  const [error, setError] = useState('')
  const savedEntry = useMemo(() => loadSaved().find((s) => s.id === id), [id])
  const [videoId, setVideoId] = useState<string | undefined>(savedEntry?.videoId)
  const [offset, setOffset] = useState(savedEntry?.offset ?? 0)
  const [link, setLink] = useState('')
  const [linkError, setLinkError] = useState('')
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [showEnglish, setShowEnglish] = useState(false)
  const [english, setEnglish] = useState<Record<number, string>>({})
  const [dict, setDict] = useState<DictData | null>(null)
  const [word, setWord] = useState<string | null>(null)

  const playerRef = useRef<YTPlayer | null>(null)
  const holderRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLOListElement | null>(null)
  const pending = useRef(new Set<number>())

  useEffect(() => {
    getLyrics(id)
      .then(setSong)
      .catch((e) => setError(e instanceof Error ? e.message : 'Lyrics could not be loaded.'))
    loadDictionary().then(setDict).catch(() => setDict(null))
  }, [id])

  const lines: Line[] = useMemo(() => (song?.syncedLyrics ? parseLrc(song.syncedLyrics) : []), [song])
  const synced = lines.length > 0

  // Remember this song (and its video and timing) on this device.
  useEffect(() => {
    if (song) upsertSaved({ id, title: song.trackName, artist: song.artistName, videoId, offset })
  }, [song, id, videoId, offset])

  // Create the YouTube player once we have a video.
  useEffect(() => {
    if (!videoId || !holderRef.current) return
    let cancelled = false
    const mount = document.createElement('div')
    holderRef.current.replaceChildren(mount)
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return
        playerRef.current = new YT.Player(mount, {
          videoId,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 0 },
          events: { onStateChange: (e) => setPlaying(e.data === 1) },
        })
      })
      .catch((e) => setLinkError(e.message))
    return () => {
      cancelled = true
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [videoId])

  // Follow the song's clock.
  useEffect(() => {
    const t = setInterval(() => {
      const p = playerRef.current
      if (p && typeof p.getCurrentTime === 'function') setTime(p.getCurrentTime() || 0)
    }, 200)
    return () => clearInterval(t)
  }, [])

  const now = time + offset
  let active = -1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= now) active = i
    else break
  }

  // Keep the current line in the middle of the lyrics box.
  useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>(`[data-line="${active}"]`)
    if (!list || !el) return
    const target = el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2
    list.scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [active])

  // English for the current line and the next two, fetched only when the toggle is on.
  const translateLine = useCallback(
    (i: number) => {
      const text = synced ? lines[i]?.text : undefined
      if (!text || english[i] !== undefined || pending.current.has(i)) return
      pending.current.add(i)
      toEnglish(text)
        .then((en) => setEnglish((m) => ({ ...m, [i]: en })))
        .catch(() => setEnglish((m) => ({ ...m, [i]: '' })))
        .finally(() => pending.current.delete(i))
    },
    [lines, synced, english],
  )
  useEffect(() => {
    if (!showEnglish || !synced) return
    for (const i of [Math.max(active, 0), active + 1, active + 2]) translateLine(i)
  }, [showEnglish, active, synced, translateLine])

  function seekToLine(i: number) {
    const p = playerRef.current
    if (!p) return
    p.seekTo(Math.max(lines[i].time - offset, 0), true)
    p.playVideo()
  }

  if (error) {
    return (
      <div className="card">
        <p>{error}</p>
        <Link to="/canciones" className="btn">Volver</Link>
      </div>
    )
  }
  if (!song) return <p className="muted">Cargando la letra…</p>

  const ytSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.artistName} ${song.trackName}`)}`

  return (
    <div className="song-player">
      <Link to="/canciones" className="back-link">← Canciones</Link>
      <header className="song-head">
        <h1>{song.trackName}</h1>
        <p className="muted">
          {song.artistName}
          {song.albumName ? ` · ${song.albumName}` : ''}
        </p>
      </header>

      {!videoId ? (
        <section className="card add-video">
          <h2 className="small-head">Add the music</h2>
          <ol className="steps">
            <li>
              <a className="btn" href={ytSearch} target="_blank" rel="noreferrer">
                ▶️ Find it on YouTube ↗
              </a>
            </li>
            <li>Copy the video’s link (Share → Copy link), then paste it here:</li>
          </ol>
          <form
            className="dict-search"
            onSubmit={(e) => {
              e.preventDefault()
              const vid = parseYouTubeId(link)
              if (!vid) {
                setLinkError('That doesn’t look like a YouTube link. It should start with youtube.com or youtu.be.')
                return
              }
              setLinkError('')
              setVideoId(vid)
            }}
          >
            <input className="search" id="song-link" placeholder="https://youtu.be/…" value={link} onChange={(e) => setLink(e.target.value)} aria-label="YouTube link" />
            <button className="btn btn-primary" type="submit" disabled={!link.trim()}>
              Usar video
            </button>
          </form>
          {linkError && <p className="error">{linkError}</p>}
        </section>
      ) : (
        <div className="song-video">
          <div className="video-frame" ref={holderRef} />
          <div className="song-controls">
            <button
              className="btn"
              onClick={() => {
                if (playing) {
                  playerRef.current?.pauseVideo()
                  return
                }
                playerRef.current?.playVideo()
                // On a phone, bring the lyrics into view; the music keeps playing above.
                if (window.innerWidth < 700) listRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
              }}
            >
              {playing ? '⏸ Pausa' : '▶️ Play'}
            </button>
            {synced && (
              <div className="sync-nudge" role="group" aria-label="Adjust lyric timing">
                <button className="btn" onClick={() => setOffset((o) => Math.round((o - 0.5) * 10) / 10)} title="Lyrics are early: wait longer">−0.5 s</button>
                <span className="muted offset">{offset > 0 ? `+${offset}` : offset} s</span>
                <button className="btn" onClick={() => setOffset((o) => Math.round((o + 0.5) * 10) / 10)} title="Lyrics are late: show them sooner">+0.5 s</button>
              </div>
            )}
            <label className="toggle">
              <input type="checkbox" checked={showEnglish} onChange={(e) => setShowEnglish(e.target.checked)} />
              English
            </label>
            <button className="link-btn" onClick={() => setVideoId(undefined)}>Change video</button>
          </div>
          {synced && <p className="muted sync-tip">Lyrics off? Use −/+ until the highlight matches the singer. Tap any line to jump there.</p>}
        </div>
      )}

      {synced ? (
        <ol className="lyrics" ref={listRef} aria-label="Lyrics">
          {lines.map((l, i) => (
            <li key={i} data-line={i} className={`lyric ${i === active ? 'active' : i < active ? 'past' : ''}`}>
              <button className="lyric-time" onClick={() => seekToLine(i)} disabled={!videoId} aria-label={`Play from ${formatTime(l.time)}`}>
                {formatTime(l.time)}
              </button>
              <div className="lyric-body">
                <p className="lyric-es" lang="es">
                  {l.text ? <Words text={l.text} onWord={setWord} /> : <span className="muted">♪</span>}
                </p>
                {showEnglish && l.text && (i <= active + 2 || english[i]) && (
                  <p className="lyric-en">{english[i] === undefined ? '…' : english[i] || '(translation unavailable)'}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <section className="card">
          <p className="muted">These lyrics have no timing, so they won’t follow the music. Tap a word to look it up.</p>
          <div className="plain-lyrics" lang="es">
            {(song.plainLyrics ?? '').split('\n').map((l, i) => (
              <p key={i}>{l ? <Words text={l} onWord={setWord} /> : ' '}</p>
            ))}
          </div>
        </section>
      )}

      {word && <WordSheet word={word} dict={dict} onClose={() => setWord(null)} />}

      <p className="credits">Lyrics from <a href="https://lrclib.net" target="_blank" rel="noreferrer">LRCLIB</a>. English lines are machine translations (MyMemory) and can be rough.</p>
    </div>
  )
}

function Words({ text, onWord }: { text: string; onWord: (w: string) => void }) {
  const parts = text.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/)
  return (
    <>
      {parts.map((p, i) =>
        /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(p) ? (
          <button key={i} className="lyric-word" onClick={() => onWord(p)}>
            {p}
          </button>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

function WordSheet({ word, dict, onClose }: { word: string; dict: DictData | null; onClose: () => void }) {
  const lower = word.toLowerCase()
  const lemma = dict ? (dict.words[lower] ? lower : dict.forms[lower]) : undefined
  const entry = lemma && dict ? dict.words[lemma] : undefined
  useEffect(() => speak(word), [word])
  return (
    <div className="word-sheet" role="dialog" aria-label={`Meaning of ${word}`}>
      <div className="word-sheet-head">
        <div>
          <strong lang="es" className="ws-word">{word}</strong>
          {lemma && lemma !== lower && <span className="muted"> · from <em>{lemma}</em></span>}
        </div>
        <div className="row">
          <SpeakButton text={word} />
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
      </div>
      {entry ? (
        <ul className="ws-meanings">
          {entry.s.slice(0, 2).map((s, i) => (
            <li key={i}>
              <span className="pos">{s.p}</span> {s.d.slice(0, 2).map((d) => d[0]).join('; ')}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{dict ? 'Not in the dictionary yet.' : 'Loading the dictionary…'}</p>
      )}
      {lemma && (
        <Link className="link-btn" to={`/diccionario/${encodeURIComponent(lemma)}`}>
          Ver en el diccionario →
        </Link>
      )}
    </div>
  )
}
