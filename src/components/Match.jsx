import { useEffect, useState } from 'react'
import Challenge from './Challenge.jsx'
import { ACTIVITIES } from '../data/activities.js'
import { findTrack } from '../lib/music.js'
import { currentMatch, roundLabel } from '../logic/tournament.js'
import { members } from '../lib/members.js'
import { sfx } from '../lib/sound.js'

export default function Match({ tournament, challenge, score, onWinner, onChange }) {
  const match = currentMatch(tournament)
  const activity = ACTIVITIES[challenge.type]
  const [playing, setPlaying] = useState(false)
  const [picked, setPicked] = useState(null)
  const number = tournament.matches.indexOf(match) + 1

  useEffect(() => {
    sfx.versus()
    // precarga el audio para que suene sin espera
    if (challenge.type === 'song' || challenge.type === 'lyrics') findTrack(...activity.pool[challenge.index]).catch(() => {})
  }, [])
  useEffect(() => {
    if (picked === null) return
    const id = setTimeout(() => onWinner(picked), 900)
    return () => clearTimeout(id)
  }, [picked])

  const points = (team) => (score[team.id] || 0) + (picked === team.id ? 1 : 0)
  const tie = points(match.a) === 1 && points(match.b) === 1

  const side = (team, cls) => (
    <div className={`team ${cls} ${picked === null ? '' : picked === team.id ? 'won' : 'dim'}`}>
      <h2>{team.name}</h2>
      <p>{members(team, tournament.anonymous)}</p>
      <div className="pips" aria-label={`${points(team)} actividades ganadas`}>
        {[0, 1].map((i) => <i key={i} className={i < points(team) ? 'on' : ''}>★</i>)}
      </div>
      {playing && <button className="win-btn" disabled={picked !== null} onClick={() => setPicked(team.id)}>✔ Gana esta</button>}
    </div>
  )

  return (
    <main className="screen" style={{ '--c': activity.color }}>
      <header className="round">{roundLabel(tournament)} · duelo {number} de {tournament.matches.length} · {tie ? '🔥 ¡Empate! Define la tercera' : `actividad ${(score[match.a.id] || 0) + (score[match.b.id] || 0) + 1}`}</header>
      <section className="versus">
        {side(match.a, 'left')}
        <div className="vs">VS</div>
        {side(match.b, 'right')}
      </section>
      {playing ? (
        <Challenge challenge={challenge} teams={[match.a, match.b]} onWinner={setPicked} onSkip={() => onChange(challenge.type)} />
      ) : (
        <section className="panel">
          <div className="icon">{activity.icon}</div>
          <h3>{activity.title}</h3>
          <p>{activity.rule}</p>
          <button className="cta" autoFocus onClick={() => setPlaying(true)}>¡Empezar!</button>
        </section>
      )}
    </main>
  )
}
