import test from 'node:test'
import assert from 'node:assert/strict'
import { planTeams, createTournament, currentMatch, setWinner, eliminateFromDecider } from './tournament.js'

test('reparte a todas las personas sin equipos de 1', () => {
  assert.equal(planTeams(75, 3).length, 25)
  for (let n = 4; n <= 200; n++) {
    for (let size = 2; size <= 10; size++) {
      const sizes = planTeams(n, size)
      assert.equal(sizes.reduce((a, b) => a + b), n)
      assert.ok(Math.min(...sizes) >= 2)
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1)
    }
  }
})

test('todo torneo termina con exactamente 2 ganadores', () => {
  for (let n = 4; n <= 160; n++) {
    for (let size = 2; size <= 8; size++) {
      const players = Array.from({ length: n }, (_, i) => `P${i}`)
      let t = createTournament(players, size)
      for (let guard = 0; t.phase === 'playing' && guard < 500; guard++) {
        const m = currentMatch(t)
        t = setWinner(t, Math.random() < 0.5 ? m.a.id : m.b.id)
      }
      if (t.phase === 'decider') t = eliminateFromDecider(t, t.decider[0])
      assert.equal(t.phase, 'champion', `${n}/${size}`)
      assert.equal(new Set(t.champions).size, 2, `${n}/${size}`)
    }
  }
})
