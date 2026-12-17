import { useEffect, useState } from 'react'
import { sfx } from '../lib/sound.js'

const number = (team) => team.name.replace('Grupo ', '')

/** Gira dos veces: primero cae en un grupo del duelo y luego en su rival. */
export default function Roulette({ teams, match, onDone }) {
  const step = 360 / teams.length
  // ángulo que deja el centro de la porción del equipo bajo la flecha (arriba)
  const angle = (team, turns) => turns * 360 - (teams.findIndex((t) => t.id === team.id) + 0.5) * step
  const [rotation, setRotation] = useState(0)
  const [landed, setLanded] = useState(0)

  useEffect(() => {
    const timers = [
      setTimeout(() => setRotation(angle(match.a, 4)), 50),
      setTimeout(() => { setLanded(1); sfx.versus() }, 2100),
      setTimeout(() => setRotation(angle(match.b, 8)), 2700),
      setTimeout(() => { setLanded(2); sfx.versus() }, 4750),
      setTimeout(onDone, 6200),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const colors = teams.map((t, i) => `hsl(${(t.id * 67) % 360} 70% 45%) ${i * step}deg ${(i + 1) * step}deg`)

  return (
    <main className="screen">
      <h2 className="title">🎡 ¿Quién pasa al frente?</h2>
      <div className="wheel-box">
        <div className="pointer">▼</div>
        <div className="wheel" style={{ background: `conic-gradient(${colors.join(',')})`, transform: `rotate(${rotation}deg)` }}>
          {teams.length <= 40 && teams.map((t, i) => (
            <span key={t.id} style={{ transform: `rotate(${(i + 0.5) * step}deg)` }}><b>{number(t)}</b></span>
          ))}
        </div>
      </div>
      <p className="draw">
        <span className={landed > 0 ? 'on' : ''}>{landed > 0 ? match.a.name : '¿?'}</span>
        <em>VS</em>
        <span className={landed > 1 ? 'on' : ''}>{landed > 1 ? match.b.name : '¿?'}</span>
      </p>
      <button onClick={onDone}>Saltar ⏭</button>
    </main>
  )
}
