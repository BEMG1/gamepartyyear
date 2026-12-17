// Fragmentos de 30 s de la API pública de iTunes: no se guardan canciones en el repo.
export const searchUrl = (artist, title) =>
  `https://itunes.apple.com/search?${new URLSearchParams({ term: `${artist} ${title}`, media: 'music', entity: 'song', limit: '25', country: 'US' })}`

export const artistUrl = (artist) =>
  `https://itunes.apple.com/search?${new URLSearchParams({ term: artist, media: 'music', entity: 'song', attribute: 'artistTerm', limit: '50', country: 'US' })}`

const clean = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

export function pickTrack(results, artist, title) {
  const ok = results.filter((r) => r.previewUrl && clean(r.artistName).includes(clean(artist)) && clean(r.trackName).includes(clean(title)))
  return ok.find((r) => !/karaoke|live|en vivo|remix/i.test(`${r.trackName} ${r.collectionName}`)) || ok[0] || null
}

/** Canciones donde el artista es el principal, sin repetir título ni versiones raras. */
export function otherTracks(results, artist) {
  const seen = new Set()
  return results.filter((r) => {
    const title = clean(r.trackName.replace(/[([].*| - .*/g, ''))
    const main = clean(r.artistName.split(/,|&| feat/i)[0])
    if (!r.previewUrl || main !== clean(artist) || seen.has(title)) return false
    if (/karaoke|live|en vivo|remix|instrumental/i.test(`${r.trackName} ${r.collectionName}`)) return false
    seen.add(title)
    return true
  })
}
