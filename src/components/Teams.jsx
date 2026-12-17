import { members } from '../lib/members.js'
function TeamGrid({ teams, anonymous, out = new Set() }) {
  return (
    <ul className="grid">
      {teams.map((team, i) => (
        <li key={team.id} className={out.has(team.id) ? 'card out' : 'card'} style={{ '--i': i, '--h': (team.id * 67) % 360 }}>
          <h3>{team.name}</h3>
          <p>{members(team, anonymous)}</p>
        </li>
      ))}
    </ul>
  )
}

export default function Teams({ tournament, onContinue }) {
  const { matches, bye } = tournament
  const teams = [...matches.flatMap((m) => [m.a, m.b]), ...(bye ? [bye] : [])].sort((a, b) => a.id - b.id)
  const out = new Set(matches.filter((m) => m.winner !== null).map((m) => (m.winner === m.a.id ? m.b.id : m.a.id)))
  return (
    <main className="screen">
      <h2 className="title">Organícense en {teams.length} grupos</h2>
      <TeamGrid teams={teams} anonymous={tournament.anonymous} out={out} />
      <button className="cta floating" onClick={onContinue}>¡A jugar!</button>
    </main>
  )
}

export function Reorg({ teams, anonymous, onContinue }) {
  return (
    <main className="screen">
      <h2 className="title">🔀 ¡Reorganización!</h2>
      <p className="sub">Sobrevivientes: mézclense y organícense en {teams.length} grupos rumbo a la final</p>
      <TeamGrid teams={teams} anonymous={anonymous} />
      <button className="cta floating" onClick={onContinue}>Continuar</button>
    </main>
  )
}
