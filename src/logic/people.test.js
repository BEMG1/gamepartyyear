import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePeople, sheetCsvUrl } from './people.js'
import { createTournament, balanceTeams } from './tournament.js'

test('lee CSV con encabezado en cualquier orden, JSON y solo nombres', () => {
  assert.deepEqual(parsePeople('"Género","Nombre","Edad"\n"Mujer","Ana, M.","25"'), [{ name: 'Ana, M.', g: 'F', r: '20' }])
  assert.deepEqual(parsePeople('[{"Nombre":"Luis","Edad":41,"Genero":"M"}]'), [{ name: 'Luis', g: 'M', r: '40' }])
  assert.deepEqual(parsePeople('Ana\nAna').map((p) => p.name), ['Ana', 'Ana (2)'])
})

test('convierte el enlace de la hoja', () => {
  assert.match(sheetCsvUrl('https://docs.google.com/spreadsheets/d/abc-1/edit#gid=5'), /abc-1\/gviz\/tq\?tqx=out:csv&gid=5$/)
})

const person = (i, g, r) => ({ name: `P${i}`, g, r })
const count = (team, people, key, value) => team.filter((n) => people[n][key] === value).length

test('4 grupos de 4: 2 mujeres, 2 hombres y todos los rangos de edad', () => {
  const list = Array.from({ length: 16 }, (_, i) => person(i, i < 8 ? 'F' : 'M', ['20', '30', '40'][i % 3]))
  for (let run = 0; run < 30; run++) {
    const t = createTournament(list.map((p) => p.name), 4, Math.random, Object.fromEntries(list.map((p) => [p.name, p])))
    for (const team of t.matches.flatMap((m) => [m.a, m.b])) {
      assert.equal(count(team.members, t.people, 'g', 'F'), 2)
      for (const r of ['20', '30', '40']) assert.ok(count(team.members, t.people, 'r', r) >= 1)
    }
  }
})

test('parejas mixtas al reorganizar', () => {
  const list = Array.from({ length: 12 }, (_, i) => person(i, i % 2 ? 'F' : 'M', '20'))
  const people = Object.fromEntries(list.map((p) => [p.name, p]))
  for (let run = 0; run < 50; run++) {
    for (const pair of balanceTeams(list.map((p) => p.name), [2, 2, 2, 2, 2, 2], people, ['g'])) {
      assert.equal(count(pair, people, 'g', 'F'), 1)
    }
  }
})
