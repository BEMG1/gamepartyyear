import { useEffect } from 'react'
import { currentMatch, roundLabel } from '../logic/tournament.js'
import { sfx } from '../lib/sound.js'

/** Presentación del duelo: quién contra quién. */
export default function Versus({ tournament, onStart }) {
  const match = currentMatch(tournament)
  useEffect(() => { sfx.versus() }, [])

  const side = (team, cls) => (
    <div className={`team ${cls}`}>
      <h2>{team.name}</h2>
      <ul>
        {tournament.anonymous ? <li>{team.members.length} personas</li> : team.members.map((m) => <li key={m}>{m}</li>)}
      </ul>
    </div>
  )

  return (
    <main className="screen center">
      <header className="round">{roundLabel(tournament)} · al mejor de 3</header>
      <section className="versus big">
        {side(match.a, 'left')}
        <div className="vs">VS</div>
        {side(match.b, 'right')}
      </section>
      <button className="cta" autoFocus onClick={onStart}>¡Empezar duelo!</button>
    </main>
  )
}
