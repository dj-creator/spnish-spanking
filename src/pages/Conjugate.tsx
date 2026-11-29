import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { conjugate, findVerb, guessVerb, persons, tenses, verbs } from '../data/verbs'
import SpeakButton from '../components/SpeakButton'
import { ConjTabs } from './ConjCourse'

export default function Conjugate() {
  const { verb: param } = useParams()
  const navigate = useNavigate()
  const [q, setQ] = useState(param ?? '')
  const verb = param ? findVerb(param) ?? guessVerb(param) : undefined

  return (
    <div>
      <ConjTabs />
      <Link to="/conjugar/curso" className="card course-promo">
        <span>
          🎓 <strong>Curso de conjugación</strong> · 13 units with English explanations, worksheets and quizzes
        </span>
        <span aria-hidden="true">→</span>
      </Link>
      <h1>Conjugador</h1>
      <p className="muted">
        Every tense, Mexican style: we use <strong>ustedes</strong> for all plural “you”, so there is no vosotros.
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) navigate(`/conjugar/${q.trim().toLowerCase()}`)
        }}
      >
        <input
          className="search"
          type="search"
          placeholder="Escribe un verbo: tener, platicar…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Verb to conjugate"
        />
        <button className="btn btn-primary" type="submit">Conjugar</button>
      </form>

      {param && !verb && (
        <div className="card">
          <p>“{param}” doesn’t look like a Spanish infinitive. Infinitives end in -ar, -er or -ir.</p>
        </div>
      )}

      {verb && (
        <section>
          <div className="verb-head card">
            <div className="dict-head">
              <h2 lang="es-MX">{verb.inf}</h2>
              <SpeakButton text={verb.inf} />
            </div>
            <p>{verb.en}</p>
            {verb.mx && <p className="mx-note">🇲🇽 {verb.mx}</p>}
          </div>
          <div className="tense-grid">
            {tenses.map((t) => {
              const forms = conjugate(verb, t.id)
              return (
                <div className="card tense" key={t.id}>
                  <h3>
                    {t.name} <small className="muted">{t.en}</small>
                  </h3>
                  <table>
                    <tbody>
                      {persons.map((p, i) => (
                        <tr key={p}>
                          <th scope="row">{p}</th>
                          <td lang="es-MX">
                            {t.id === 'subjuntivo' ? <span className="muted">que </span> : null}
                            {forms[i]}
                          </td>
                          <td className="td-speak">
                            <SpeakButton text={`${p.split(' /')[0]} ${forms[i]}`} label={`Escuchar ${forms[i]}`} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="tip">{t.tip}</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <h2 className="section-title">Verbos comunes</h2>
      <ul className="verb-pills">
        {verbs.map((v) => (
          <li key={v.inf}>
            <Link to={`/conjugar/${v.inf}`} className={v.inf === verb?.inf ? 'active' : ''}>
              {v.inf}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
