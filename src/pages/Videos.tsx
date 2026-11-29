import { useState } from 'react'
import { addVideo, removeVideo, useProgress } from '../lib/progress'

function parseYouTubeId(input: string): string | null {
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  try {
    const u = new URL(s)
    if (u.hostname === 'youtu.be') return u.pathname.slice(1, 12) || null
    if (u.hostname.endsWith('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v')!.slice(0, 11)
      const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/)
      if (m) return m[2]
    }
  } catch {
    /* not a URL */
  }
  return null
}

export default function Videos() {
  const p = useProgress()
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState<string | null>(p.videos[0]?.id ?? null)

  return (
    <div>
      <h1>Videos</h1>
      <p className="muted">
        Save Mexican Spanish YouTube videos you want to study: telenovelas, vlogs, cooking, music. Turn on Spanish
        subtitles in the player (⚙️ → Subtitles) and slow it down to 0.75×.
      </p>
      <form
        className="card video-form"
        onSubmit={(e) => {
          e.preventDefault()
          const id = parseYouTubeId(url)
          if (!id) {
            setError('That doesn’t look like a YouTube link.')
            return
          }
          addVideo(id, title.trim() || 'Video sin título')
          setPlaying(id)
          setUrl('')
          setTitle('')
          setError('')
        }}
      >
        <input className="search" placeholder="Pega un link de YouTube…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="YouTube link" />
        <input className="search" placeholder="Título (opcional)" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" />
        <button className="btn btn-primary" type="submit">Guardar</button>
        {error && <p className="error">{error}</p>}
      </form>

      {playing && (
        <div className="video-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${playing}?cc_lang_pref=es&cc_load_policy=1&hl=es`}
            title="YouTube video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {p.videos.length === 0 ? (
        <div className="card center">
          <p>No videos yet. Paste a link above to start your list.</p>
        </div>
      ) : (
        <ul className="video-list">
          {p.videos.map((v) => (
            <li key={v.id} className={`card video-item ${playing === v.id ? 'active' : ''}`}>
              <button className="video-thumb" onClick={() => setPlaying(v.id)} aria-label={`Play ${v.title}`}>
                <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" />
              </button>
              <div className="video-meta">
                <strong>{v.title}</strong>
                <div className="row">
                  <button className="link-btn" onClick={() => setPlaying(v.id)}>▶ Ver</button>
                  <button className="link-btn danger" onClick={() => removeVideo(v.id)}>Quitar</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
