// Verifica que cada canción de src/data/questions.js tenga fragmento en iTunes.
import { SONGS, ERAS } from '../src/data/questions.js'
import { pickTrack, searchUrl } from '../src/lib/itunes.js'

let failed = 0
const all = [...SONGS, ...ERAS]
for (const [artist, title] of all) {
  try {
    const res = await fetch(searchUrl(artist, title))
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const track = pickTrack((await res.json()).results, artist, title)
    if (!track) throw new Error('sin fragmento')
    console.log(`ok    ${artist} — ${title}  ->  ${track.trackName} (${track.collectionName})`)
  } catch (error) {
    failed++
    console.log(`FALLA ${artist} — ${title}: ${error.message}`)
  }
  await new Promise((r) => setTimeout(r, 3100)) // la API admite ~20 consultas por minuto
}
console.log(`\n${all.length - failed}/${all.length} disponibles`)
process.exitCode = failed ? 1 : 0
