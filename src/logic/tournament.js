// Lógica pura del torneo (sin React) para poder probarla.

// Cuando quedan estas personas (o estos equipos) o menos, todo se reorganiza en parejas.
export const REORG_PLAYERS = 12
export const REORG_TEAMS = 3

export function shuffle(list, random = Math.random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Cuántos equipos salen y de cuántas personas. Nunca hay equipos de 1. */
export function planTeams(players, size) {
  const count = Math.max(2, Math.min(Math.floor(players / 2), Math.round(players / size)))
  const base = Math.floor(players / count)
  const bigger = players % count
  return Array.from({ length: count }, (_, i) => base + (i < bigger ? 1 : 0))
}

/**
 * Reparte personas en grupos del tamaño pedido, mezclando género (prioridad) y edad.
 * Parte de un reparto al azar e intercambia personas mientras mejore.
 */
export function balanceTeams(players, sizes, people, attrs = ['g', 'r'], random = Math.random) {
  const pool = shuffle(players, random)
  let at = 0
  const teams = sizes.map((size) => pool.slice(at, (at += size)))
  if (!people) return teams

  const weight = { g: 3, r: 1 }
  const share = {}
  for (const key of attrs) {
    share[key] = {}
    for (const p of players) share[key][people[p][key]] = (share[key][people[p][key]] || 0) + 1 / players.length
  }
  // qué tan lejos está un grupo de la proporción general
  const cost = (team) => attrs.reduce((total, key) =>
    total + weight[key] * Object.entries(share[key]).reduce((sum, [value, part]) =>
      sum + (team.filter((p) => people[p][key] === value).length - team.length * part) ** 2, 0), 0)

  for (let improved = true, pass = 0; improved && pass < 30; pass++) {
    improved = false
    for (let a = 0; a < teams.length; a++) {
      for (let b = a + 1; b < teams.length; b++) {
        for (let i = 0; i < teams[a].length; i++) {
          for (let j = 0; j < teams[b].length; j++) {
            const before = cost(teams[a]) + cost(teams[b])
            ;[teams[a][i], teams[b][j]] = [teams[b][j], teams[a][i]]
            if (cost(teams[a]) + cost(teams[b]) < before - 1e-9) improved = true
            else [teams[a][i], teams[b][j]] = [teams[b][j], teams[a][i]]
          }
        }
      }
    }
  }
  return teams
}

function buildTeams(groups, firstId) {
  return groups.map((members, i) => ({
    id: firstId + i,
    name: `Grupo ${i + 1}`, // la numeración vuelve a 1 al reorganizar
    members,
    byes: 0,
  }))
}

/** Arma los duelos de una ronda; con número impar pasa directo quien menos veces lo ha hecho. */
function pairRound(teams, random) {
  let pool = shuffle(teams, random)
  let bye = null
  if (pool.length % 2) {
    const chosen = [...pool].sort((a, b) => a.byes - b.byes)[0]
    pool = pool.filter((t) => t !== chosen)
    bye = { ...chosen, byes: chosen.byes + 1 }
  }
  const matches = []
  for (let i = 0; i < pool.length; i += 2) matches.push({ a: pool[i], b: pool[i + 1], winner: null })
  return { matches, bye }
}

export function createTournament(players, size, random = Math.random, people = null) {
  const teams = buildTeams(balanceTeams(players, planTeams(players.length, size), people, ['g', 'r'], random), 0)
  return { people, round: 1, ...pairRound(teams, random), nextId: teams.length, phase: 'playing', reorg: null, decider: null, champions: null }
}

export const currentMatch = (t) => t.matches.find((m) => m.winner === null)

export function setWinner(t, teamId, random = Math.random) {
  const index = t.matches.findIndex((m) => m.winner === null)
  if (t.phase !== 'playing' || index < 0) return t
  const match = t.matches[index]
  if (teamId !== match.a.id && teamId !== match.b.id) return t
  const matches = t.matches.map((m, i) => (i === index ? { ...m, winner: teamId } : m))
  const next = { ...t, matches, reorg: null }
  return matches.every((m) => m.winner !== null) ? closeRound(next, random) : next
}

function closeRound(t, random) {
  let survivors = t.matches.map((m) => (m.a.id === m.winner ? m.a : m.b))
  if (t.bye) survivors.push(t.bye)
  const players = survivors.flatMap((s) => s.members)
  // resumen de la ronda que acaba de terminar, para la tabla
  const last = {
    round: t.round,
    passed: survivors.map((s) => s.name),
    out: t.matches.map((m) => (m.a.id === m.winner ? m.b.name : m.a.name)),
  }
  const onlyPairs = survivors.every((s) => s.members.length === 2)

  if (survivors.length === 1 && players.length <= 2) return { ...t, last, phase: 'champion', champions: players }
  // Un solo trío: desempate individual para que ganen exactamente 2.
  if (players.length === 3) return { ...t, last, phase: 'decider', decider: players }

  let nextId = t.nextId
  let reorg = null
  const due = players.length <= REORG_PLAYERS || survivors.length <= REORG_TEAMS
  if (!onlyPairs && due) {
    const count = Math.floor(players.length / 2)
    const sizes = Array.from({ length: count }, (_, i) => (i === 0 && players.length % 2 ? 3 : 2))
    // en la recta final solo importa que las parejas sean mixtas
    survivors = buildTeams(balanceTeams(players, sizes, t.people, ['g'], random), nextId)
    nextId += count
    reorg = survivors
  }
  return { ...t, last, round: t.round + 1, ...pairRound(survivors, random), nextId, reorg }
}

/** En el desempate el presentador elige a quién se elimina. */
export function eliminateFromDecider(t, player) {
  if (t.phase !== 'decider') return t
  return { ...t, phase: 'champion', champions: t.decider.filter((p) => p !== player) }
}

export function roundLabel(t) {
  const alive = t.matches.length * 2 + (t.bye ? 1 : 0)
  if (alive === 2) return 'GRAN FINAL'
  if (alive <= 4) return 'SEMIFINAL'
  return `RONDA ${t.round}`
}
