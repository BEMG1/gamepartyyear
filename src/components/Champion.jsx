import { useEffect } from 'react'
import confetti from 'canvas-confetti'

export function Champion({ tournament }) {
  const { champions, anonymous, matches } = tournament
  // sin nombres se anuncia el grupo que ganó la final
  const final = matches.at(-1)
  const team = final.winner === final.a.id ? final.a : final.b
  const winners = anonymous ? [team.name] : champions
  useEffect(() => {
    const fire = () => confetti({ particleCount: 90, spread: 100, origin: { x: Math.random(), y: 0.5 }, disableForReducedMotion: true })
    fire()
    const id = setInterval(fire, 700)
    return () => clearInterval(id)
  }, [])
  return (
    <main className="screen center">
      <div className="trophy">🏆</div>
      <h1 className="logo">¡<span>GANADORES</span>!</h1>
      <div className="winners">{winners.map((p) => <div key={p} className="winner">{p}</div>)}</div>
      {anonymous && <p className="sub">{team.members.length > 2 ? 'Los 2 que superaron el desempate' : '¡Los 2 campeones!'}</p>}
    </main>
  )
}

export function Decider({ players, anonymous, onEliminate }) {
  return (
    <main className="screen center">
      <h2 className="title">⚡ Desempate final</h2>
      <p className="sub">Quedan 3 y solo ganan 2. Por turnos, cada uno dice una canción distinta: el primero que no pueda, sale. {anonymous ? 'Párense en fila y toca su puesto.' : 'Toca su nombre.'}</p>
      <div className="winners">{players.map((p, i) => <button key={p} className="winner" onClick={() => onEliminate(p)}>{anonymous ? `Persona ${i + 1}` : p}</button>)}</div>
    </main>
  )
}
