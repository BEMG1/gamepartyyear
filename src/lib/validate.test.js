import test from 'node:test'
import assert from 'node:assert/strict'
import { findSong, sameTitle } from './validate.js'

const r = (title, name) => ({ title, artist: { name } })

test('tolera tildes, espacios y errores de dedo', () => {
  assert.ok(sameTitle('amor foda', 'Amorfoda'))
  assert.ok(sameTitle('titi me pregunto', 'Tití Me Preguntó'))
  assert.ok(sameTitle('la rebelion', 'Rebelión (Remastered)'))
  assert.ok(!sameTitle('Tusa', 'Tuya'))
  assert.ok(!sameTitle('', 'Tusa'))
})

test('exige que sea del artista', () => {
  const results = [r('Gasolina', 'Daddy Yankee'), r('Tusa', 'KAROL G')]
  assert.ok(findSong(results, 'Karol G', 'tusa'))
  assert.equal(findSong(results, 'Karol G', 'Gasolina'), null)
})
