import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { formatTime, getLyrics, parseLrc, searchLyrics, type Line, type LyricsResult } from '../lib/lyrics'
import { loadYouTubeApi, parseYouTubeId, type YTPlayer } from '../lib/youtube'
import { toEnglish } from '../lib/freeTranslate'
import { loadDictionary, type DictData } from '../lib/dictionary'
import { speak } from '../lib/speech'
import SpeakButton from '../components/SpeakButton'
import { buildSongQuiz, type QuizQuestion } from '../lib/songQuiz'
import { addToFlashcards, addXp } from '../lib/progress'
import { wordId } from '../data/course'
import { playCorrect, playWrong } from '../lib/sounds'
import { setMediaPlaying } from '../lib/activity'

// Artists to get started (Mexican and Mexico-loved). Search only: the lyrics come from LRCLIB.
const STARTERS = ['Natalia Lafourcade', 'Juan Gabriel', 'Café Tacvba', 'Vicente Fernández', 'Maná', 'Luis Miguel', 'Carin León', 'Julieta Venegas', 'Los Ángeles Azules', 'Selena']

type Saved = { id: number; title: string; artist: string; videoId?: string; offset: number; fav?: boolean; best?: number }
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
function readPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}
function writePref(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

/** Save or update a song, keeping its star and best score. Starred songs are never dropped. */
function upsertSaved(song: Partial<Saved> & { id: number }, moveToTop = true) {
  const all = loadSaved()
  const old = all.find((s) => s.id === song.id)
  const merged = { offset: 0, title: '', artist: '', ...old, ...song } as Saved
  const rest = all.filter((s) => s.id !== song.id)
  const list = moveToTop ? [merged, ...rest] : all.map((s) => (s.id === song.id ? merged : s))
  if (!old && !moveToTop) list.unshift(merged)
  const favs = list.filter((s) => s.fav)
  const others = list.filter((s) => !s.fav).slice(0, 30)
  storeSaved(list.filter((s) => favs.includes(s) || others.includes(s)))
}

function Star({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      className={`star ${on ? 'on' : ''}`}
      aria-pressed={on}
      aria-label={on ? `Quitar ${label} de favoritas` : `Añadir ${label} a favoritas`}
      title={on ? 'Quitar de favoritas' : 'Añadir a favoritas'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onToggle()
      }}
    >
      {on ? '★' : '☆'}
    </button>
  )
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
  const [saved, setSaved] = useState<Saved[]>(loadSaved)
  const toggleFav = (s: Saved) => {
    upsertSaved({ id: s.id, fav: !s.fav }, false)
    setSaved(loadSaved())
  }
  const removeSaved = (s: Saved) => {
    storeSaved(loadSaved().filter((x) => x.id !== s.id))
    setSaved(loadSaved())
  }
  const clearRecent = () => {
    storeSaved(loadSaved().filter((x) => x.fav))
    setSaved(loadSaved())
  }
  const favorites = saved.filter((s) => s.fav)
  const recent = saved.filter((s) => !s.fav)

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
          {favorites.length > 0 && (
            <section>
              <h2 className="small-head">⭐ Favoritas</h2>
              <SavedList songs={favorites} onToggle={toggleFav} />
            </section>
          )}
          {recent.length > 0 && (
            <section>
              <div className="section-head">
                <h2 className="small-head">Recientes</h2>
                <button className="link-btn danger" onClick={clearRecent}>Borrar recientes</button>
              </div>
              <SavedList songs={recent} onToggle={toggleFav} onRemove={removeSaved} />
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

function SavedList({ songs, onToggle, onRemove }: { songs: Saved[]; onToggle: (s: Saved) => void; onRemove?: (s: Saved) => void }) {
  return (
    <ul className="song-list">
      {songs.map((s) => (
        <li key={s.id} className="saved-row">
          <Link className="song-row" to={`/canciones/${s.id}`}>
            <span className="song-icon" aria-hidden="true">{s.videoId ? '▶️' : '🎵'}</span>
            <span className="song-meta">
              <strong>{s.title}</strong>
              <span className="muted">
                {s.artist}
                {s.best !== undefined ? ` · Quiz: ${s.best}%` : ''}
              </span>
            </span>
          </Link>
          <Star on={!!s.fav} onToggle={() => onToggle(s)} label={s.title} />
          {onRemove && (
            <button type="button" className="remove-btn" onClick={() => onRemove(s)} aria-label={`Quitar ${s.title} de recientes`} title="Quitar">
              ✕
            </button>
          )}
        </li>
      ))}
    </ul>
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
  const [showEnglish, setShowEnglishState] = useState(() => readPref('spnish-spanking:song-english', true))
  const setShowEnglish = (v: boolean) => {
    setShowEnglishState(v)
    writePref('spnish-spanking:song-english', v)
  }
  // English for each distinct Spanish line (a chorus is translated once), cached per song on this device.
  const [english, setEnglish] = useState<Record<string, string>>(() => readPref(`spnish-spanking:song-en:${id}`, {}))
  const [englishError, setEnglishError] = useState('')
  const [dict, setDict] = useState<DictData | null>(null)
  const [word, setWord] = useState<string | null>(null)

  const playerRef = useRef<YTPlayer | null>(null)
  const holderRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLOListElement | null>(null)
  const pending = useRef(new Set<string>())
  const [fav, setFav] = useState(!!savedEntry?.fav)
  const [best, setBest] = useState<number | undefined>(savedEntry?.best)
  const [ended, setEnded] = useState(false)
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null)
  const quizRef = useRef<HTMLDivElement | null>(null)
  const [noQuiz, setNoQuiz] = useState(false)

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

  // Create the YouTube player once we have a video and the page (with its video box) has loaded.
  const songLoaded = !!song
  useEffect(() => {
    if (!videoId || !songLoaded || !holderRef.current) return
    let cancelled = false
    const mount = document.createElement('div')
    holderRef.current.replaceChildren(mount)
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return
        playerRef.current = new YT.Player(mount, {
          videoId,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 0 },
          events: {
            onStateChange: (e) => {
              setPlaying(e.data === 1)
              setMediaPlaying(e.data === 1) // listening to a song counts as study time
              if (e.data === 0) setEnded(true) // 0 = the video finished
              if (e.data === 1) setEnded(false)
            },
          },
        })
      })
      .catch((e) => setLinkError(e.message))
    return () => {
      cancelled = true
      setMediaPlaying(false)
      playerRef.current?.destroy()
      playerRef.current = null
    }
  }, [videoId, songLoaded])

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

  // Every lyric line as plain text, timed or not.
  const texts: string[] = useMemo(
    () => (synced ? lines.map((l) => l.text) : (song?.plainLyrics ?? '').split('\n')).map((t) => t.trim()),
    [synced, lines, song],
  )

  // Translate the whole song into English, starting from where the song is now, three lines at a time.
  const activeRef = useRef(active)
  activeRef.current = active
  // The workers below read translations through this ref so they always see the latest ones.
  const englishRef = useRef(english)
  englishRef.current = english
  useEffect(() => {
    if (!showEnglish || !song || englishError) return
    let stopped = false
    const queue = () => {
      const from = Math.max(activeRef.current, 0)
      const order = [...texts.slice(from), ...texts.slice(0, from)]
      return [...new Set(order)].filter((t) => /[\p{L}]/u.test(t) && englishRef.current[t] === undefined && !pending.current.has(t))
    }
    async function worker() {
      while (!stopped) {
        const next = queue()[0]
        if (!next) return
        pending.current.add(next)
        try {
          const en = await toEnglish(next)
          englishRef.current = { ...englishRef.current, [next]: en }
          if (!stopped) setEnglish((m) => ({ ...m, [next]: en }))
        } catch (e) {
          const msg = e instanceof Error ? e.message : ''
          if (/today|reset|connection|reach/i.test(msg)) {
            if (!stopped) setEnglishError(msg)
            stopped = true
          } else {
            englishRef.current = { ...englishRef.current, [next]: '' }
            if (!stopped) setEnglish((m) => ({ ...m, [next]: '' }))
          }
        } finally {
          pending.current.delete(next)
        }
      }
    }
    worker()
    worker()
    worker()
    return () => {
      stopped = true
    }
  }, [showEnglish, song, texts, englishError])  

  // Save translations so replaying the song costs nothing.
  useEffect(() => {
    writePref(`spnish-spanking:song-en:${id}`, english)
  }, [english, id])

  const totalCount = new Set(texts.filter((t) => /[\p{L}]/u.test(t))).size
  const uniqueDone = new Set(texts.filter((t) => english[t] !== undefined && /[\p{L}]/u.test(t))).size

  function englishFor(t: string) {
    if (!showEnglish || !/[\p{L}]/u.test(t)) return null
    const en = english[t]
    return <p className="lyric-en" lang="en">{en === undefined ? '…' : en || '(no translation for this line)'}</p>
  }

  function startQuiz() {
    if (!dict || !song) return
    const qs = buildSongQuiz(texts, english, dict)
    if (qs.length === 0) {
      setNoQuiz(true)
      return
    }
    playerRef.current?.pauseVideo()
    setEnded(false)
    setQuiz(qs)
    setTimeout(() => quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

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
        <div className="song-title-row">
          <h1>{song.trackName}</h1>
          <Star
            on={fav}
            label={song.trackName}
            onToggle={() => {
              upsertSaved({ id, fav: !fav }, false)
              setFav(!fav)
            }}
          />
        </div>
        <p className="muted">
          {song.artistName}
          {song.albumName ? ` · ${song.albumName}` : ''}
        </p>
        {dict && !quiz && (
          <button className="btn quiz-btn" onClick={startQuiz}>
            📝 Quiz de esta canción{best !== undefined ? ` · mejor: ${best}%` : ''}
          </button>
        )}
      </header>

      {noQuiz && <p className="card">This song is too short to make a quiz from.</p>}

      {ended && !quiz && dict && (
        <div className="card song-ended">
          <p>
            <strong>🎉 ¡Terminó la canción!</strong> How much did you catch?
          </p>
          <div className="row">
            <button className="btn btn-primary" onClick={startQuiz}>📝 Tomar el quiz</button>
            <button className="btn" onClick={() => setEnded(false)}>Ahora no</button>
          </div>
        </div>
      )}

      {quiz && (
        <div ref={quizRef}>
          <SongQuiz
            questions={quiz}
            onFinish={(pct) => {
              const newBest = Math.max(pct, best ?? 0)
              setBest(newBest)
              upsertSaved({ id, best: newBest }, false)
            }}
            onRetry={startQuiz}
            onClose={() => setQuiz(null)}
          />
        </div>
      )}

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
              upsertSaved({ id, videoId: vid }, false)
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
            <button className="link-btn" onClick={() => setVideoId(undefined)}>Change video</button>
          </div>
          {synced && <p className="muted sync-tip">Lyrics off? Use −/+ until the highlight matches the singer. Tap any line to jump there.</p>}
        </div>
      )}

      <div className="lyrics-bar">
        <label className="toggle">
          <input type="checkbox" checked={showEnglish} onChange={(e) => setShowEnglish(e.target.checked)} />
          Mostrar inglés
        </label>
        {showEnglish && !englishError && uniqueDone < totalCount && (
          <span className="muted">Traduciendo… {uniqueDone}/{totalCount}</span>
        )}
      </div>
      {showEnglish && englishError && <p className="card error">{englishError} The lines already translated stay.</p>}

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
                {englishFor(l.text)}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <section className="card">
          <p className="muted">These lyrics have no timing, so they won’t follow the music. Tap a word to look it up.</p>
          <div className="plain-lyrics">
            {(song.plainLyrics ?? '').split('\n').map((l, i) => (
              <div key={i} className="plain-line">
                <p lang="es">{l ? <Words text={l} onWord={setWord} /> : '\u00a0'}</p>
                {englishFor(l.trim())}
              </div>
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

/* ---------------- Quiz ---------------- */

function SongQuiz({
  questions,
  onFinish,
  onRetry,
  onClose,
}: {
  questions: QuizQuestion[]
  onFinish: (percent: number) => void
  onRetry: () => void
  onClose: () => void
}) {
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<string | null>(null)
  const [right, setRight] = useState(0)
  const [missed, setMissed] = useState<{ es: string; en: string }[]>([])
  const [done, setDone] = useState(false)
  const [added, setAdded] = useState(false)

  if (done) {
    const pct = Math.round((right / questions.length) * 100)
    return (
      <section className="card quiz quiz-done" aria-live="polite">
        <div className="finish-emoji" aria-hidden="true">{pct >= 80 ? '🏆' : pct >= 50 ? '🎶' : '💪'}</div>
        <h2>
          {right} / {questions.length} · {pct}%
        </h2>
        <p>{pct >= 80 ? '¡Qué padre! You really know this song.' : pct >= 50 ? '¡Bien! Listen once more and try again.' : 'Keep listening. Every replay helps.'}</p>
        <p className="muted">+{right * 3} ⭐</p>
        {missed.length > 0 && (
          <div className="missed">
            <p className="small-head">Palabras para repasar</p>
            <ul className="word-chips">
              {missed.map((m) => (
                <li key={m.es} className="chip-static">
                  <span lang="es">{m.es}</span> <span className="muted">{m.en}</span>
                </li>
              ))}
            </ul>
            <button
              className="btn"
              disabled={added}
              onClick={() => {
                for (const m of missed) addToFlashcards(wordId({ es: m.es, en: m.en }), m)
                setAdded(true)
              }}
            >
              {added ? '✓ Añadidas a tus tarjetas' : '+ Añadir a tarjetas'}
            </button>
          </div>
        )}
        <div className="row center-row">
          <button className="btn btn-primary" onClick={onRetry}>Otra vez</button>
          <button className="btn" onClick={onClose}>Cerrar</button>
        </div>
      </section>
    )
  }

  const q = questions[i]
  const correct = chosen !== null && chosen === q.answer

  function choose(opt: string) {
    if (chosen !== null) return
    setChosen(opt)
    const ok = opt === q.answer
    if (ok) setRight((r) => r + 1)
    if (!ok && (q.kind === 'blank' || q.kind === 'meaning') && q.lemma) {
      const en = q.kind === 'meaning' ? q.answer : q.meaning ?? ''
      setMissed((m) => (m.some((x) => x.es === q.lemma) ? m : [...m, { es: q.lemma!, en }]))
    }
    const wait = ok ? playCorrect() : playWrong()
    setTimeout(() => speak(q.kind === 'next' ? q.answer : q.line), wait)
  }

  function next() {
    if (i + 1 >= questions.length) {
      const finalRight = right
      const pct = Math.round((finalRight / questions.length) * 100)
      addXp(finalRight * 3)
      onFinish(pct)
      setDone(true)
    } else {
      setI(i + 1)
      setChosen(null)
    }
  }

  const prompt =
    q.kind === 'blank' ? (
      <>
        <p className="eyebrow">Completa la letra</p>
        <p className="quiz-line" lang="es">
          {q.before}
          <span className={`blank ${chosen ? (correct ? 'ok' : 'bad') : ''}`}>{chosen ? q.answer : '_____'}</span>
          {q.after}
        </p>
      </>
    ) : q.kind === 'meaning' ? (
      <>
        <p className="eyebrow">¿Qué significa?</p>
        <div className="prompt-row">
          <h2 lang="es">{q.word}</h2>
          <SpeakButton text={q.word} />
        </div>
        <p className="muted quiz-context" lang="es">“{q.line}”</p>
      </>
    ) : q.kind === 'next' ? (
      <>
        <p className="eyebrow">¿Qué sigue en la canción?</p>
        <p className="quiz-line" lang="es">{q.line} …</p>
      </>
    ) : (
      <>
        <p className="eyebrow">¿Qué quiere decir?</p>
        <div className="prompt-row">
          <p className="quiz-line" lang="es">{q.line}</p>
          <SpeakButton text={q.line} />
        </div>
      </>
    )

  return (
    <section className="card quiz" aria-label="Song quiz">
      <div className="quiz-top">
        <span className="muted">
          Pregunta {i + 1} de {questions.length}
        </span>
        <button className="icon-btn" onClick={onClose} aria-label="Close quiz">✕</button>
      </div>
      <div className="bar" aria-hidden="true">
        <div className="bar-fill" style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      {prompt}
      <div className="options">
        {q.options.map((o) => (
          <button
            key={o}
            className={`option ${chosen ? (o === q.answer ? 'right' : o === chosen ? 'wrong' : '') : ''}`}
            disabled={chosen !== null}
            lang={q.kind === 'meaning' || q.kind === 'translate' ? 'en' : 'es'}
            onClick={() => choose(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {chosen !== null && (
        <div className={`quiz-feedback ${correct ? 'correct' : 'wrong'}`}>
          <strong>{correct ? '¡Muy bien!' : 'Casi.'}</strong>
          {!correct && <span> The answer is <em>{q.answer}</em>.</span>}
          {q.kind === 'blank' && q.meaning && (
            <span className="muted"> · {q.answer}: {q.meaning}</span>
          )}
          <button className="btn btn-primary" onClick={next} autoFocus>
            {i + 1 >= questions.length ? 'Ver resultado' : 'Siguiente'}
          </button>
        </div>
      )}
    </section>
  )
}
