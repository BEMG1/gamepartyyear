import { members } from '../lib/members.js'
import { roundLabel } from '../logic/tournament.js'

export default function Table({ tournament, onContinue }) {
  const { matches, bye, last, anonymous } = tournament
  const played = matches.filter((m) => m.winner !== null)
  const waiting = matches.filter((m) => m.winner === null).flatMap((m) => [m.a, m.b]).sort((a, b) => a.id - b.id)
  const alive = matches.reduce((n, m) => n + (m.winner === null ? 2 : 1), bye ? 1 : 0)

  const cell = (m, team) => (
    <td className={m.winner === team.id ? 'pass' : 'gone'}>
      <b>{team.name}</b>
      <small>{members(team, anonymous)}</small>
    </td>
  )

  return (
    <main className="screen">
      <h2 className="title">📊 Quedan {alive} grupos</h2>
      {last && (
        <div className="summary">
          <p><b>✅ Pasaron la ronda {last.round}:</b> {last.passed.join(' · ')}</p>
          <p className="gone"><b>❌ Eliminados:</b> {last.out.join(' · ')}</p>
        </div>
      )}
      <h3 className="round">{roundLabel(tournament)}{tournament.reorg ? ' · grupos nuevos' : ''}</h3>
      <ul className="waiting">
        {waiting.map((team) => <li key={team.id}><b>{team.name}</b><small>{members(team, anonymous)}</small></li>)}
        {bye && <li className="pass"><b>{bye.name}</b><small>pasa directo</small></li>}
      </ul>
      {played.length > 0 && (
        <table className="bracket">
          <thead><tr><th>Duelo</th><th>Grupo</th><th></th><th>Rival</th></tr></thead>
          <tbody>
            {played.map((m, i) => (
              <tr key={i}><td>{i + 1}</td>{cell(m, m.a)}<td>vs</td>{cell(m, m.b)}</tr>
            ))}
          </tbody>
        </table>
      )}
      <button className="cta floating" autoFocus onClick={onContinue}>Continuar</button>
    </main>
  )
}
