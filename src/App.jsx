import { useEffect, useState } from 'react'
import Setup from './components/Setup.jsx'
import Teams, { Reorg } from './components/Teams.jsx'
import Table from './components/Table.jsx'
import Roulette from './components/Roulette.jsx'
import Versus from './components/Versus.jsx'
import Match from './components/Match.jsx'
import { Champion, Decider } from './components/Champion.jsx'
import { createTournament, setWinner, eliminateFromDecider } from './logic/tournament.js'
import { ACTIVITIES } from './data/activities.js'
import { sfx } from './lib/sound.js'

const KEY = 'muerte-subita-v2'
const POINTS_TO_WIN = 2 // al mejor de 3
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}

/** Saca actividad y pregunta sin repetir hasta agotar cada lista. */
function draw(state, keepType) {
  let bag = state.bag
  let type = keepType
  if (!type) {
    if (!bag.length) bag = [...state.enabled].sort(() => Math.random() - 0.5)
    ;[type, ...bag] = bag
  }
  const pool = ACTIVITIES[type].pool
  // "song" y "lyrics" comparten canciones: se llevan juntas
  const group = type === 'lyrics' ? 'song' : type
  let used = state.used[group] || []
  if (used.length >= pool.length) used = []
  const free = pool.map((_, i) => i).filter((i) => !used.includes(i))
  const index = free[Math.floor(Math.random() * free.length)]
  return { ...state, bag, used: { ...state.used, [group]: [...used, index] }, challenge: { type, index } }
}

export default function App() {
  const [state, setState] = useState(load)
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (state) localStorage.setItem(KEY, JSON.stringify(state))
    else localStorage.removeItem(KEY)
  }, [state])

  const start = ({ players, size, enabled, anonymous, people }) => {
    setHistory([])
    setState(draw({ screen: 'teams', tournament: { ...createTournament(players, size, Math.random, people), anonymous }, enabled, bag: [], used: {} }))
  }

  const advance = (tournament) => {
    sfx.win()
    setHistory((h) => [...h, state])
    // al cerrar una ronda: primero la reorganización (si la hay) y luego la tabla
    const ended = tournament.phase === 'playing' && tournament.round !== state.tournament.round
    const screen = !ended ? 'match' : tournament.reorg ? 'reorg' : 'table'
    setState(draw({ ...state, tournament, screen }))
  }

  const undo = () => {
    setState(history.at(-1))
    setHistory(history.slice(0, -1))
  }

  const reset = () => {
    if (confirm('¿Terminar este torneo y volver a la configuración?')) { setState(null); setHistory([]) }
  }

  if (!state) return <Setup onStart={start} />

  const t = state.tournament
  const go = (screen) => setState({ ...state, screen })
  // cada duelo se sortea en la ruleta una sola vez; con un único duelo no hay qué sortear
  const pending = t.matches.filter((m) => m.winner === null)
  const duel = `${t.round}-${t.matches.length - pending.length}`
  const score = state.score?.duel === duel ? state.score.points : {}
  // cada actividad da un punto; el duelo se cierra al llegar a 2
  const point = (id) => {
    const points = { ...score, [id]: (score[id] || 0) + 1 }
    if (points[id] >= POINTS_TO_WIN) return advance(setWinner(t, id))
    sfx.win()
    setHistory((h) => [...h, state])
    setState(draw({ ...state, score: { duel, points } }))
  }
  let view
  if (state.screen === 'teams') view = <Teams tournament={t} onContinue={() => go('match')} />
  else if (t.phase === 'champion') view = <Champion tournament={t} />
  else if (t.phase === 'decider') view = <Decider players={t.decider} anonymous={t.anonymous} onEliminate={(p) => advance(eliminateFromDecider(t, p))} />
  else if (state.screen === 'reorg') view = <Reorg teams={t.reorg} anonymous={t.anonymous} onContinue={() => go('table')} />
  else if (state.screen === 'table') view = <Table tournament={t} onContinue={() => go('match')} />
  else if (pending.length > 1 && state.spun !== duel) view = (
    <Roulette key={duel} teams={pending.flatMap((m) => [m.a, m.b]).sort((a, b) => a.id - b.id)} match={pending[0]}
      onDone={() => setState({ ...state, spun: duel })} />
  )
  else if (state.intro !== duel) view = <Versus key={duel} tournament={t} onStart={() => setState({ ...state, intro: duel })} />
  else view = (
    <Match
      key={`${duel}-${state.challenge.type}-${state.challenge.index}`}
      score={score}
      tournament={t}
      challenge={state.challenge}
      onWinner={point}
      onChange={(type) => setState(draw(state, type))}
    />
  )

  return (
    <>
      <nav className="toolbar">
        {history.length > 0 && <button onClick={undo}>↩ Deshacer</button>}
        {state.screen === 'match' && t.phase === 'playing' && <button onClick={() => go('table')}>📊 Tabla</button>}
        <button title="Pantalla completa" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()}>⛶</button>
        <button onClick={reset}>✕ Salir</button>
      </nav>
      {view}
    </>
  )
}
