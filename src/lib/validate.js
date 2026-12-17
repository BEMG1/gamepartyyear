// ¿La canción es del artista? Compara contra resultados de Deezer, tolerando tildes y errores de dedo.
export const normalize = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s-\s.*$|\b(feat|ft)\b.*$/, ' ')
    .trim()
    .replace(/^(el|la|los|las|the) /, '')
    .replace(/[^a-z0-9]/g, '')

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    row = next
  }
  return row[b.length]
}

export function sameTitle(a, b) {
  const x = normalize(a)
  const y = normalize(b)
  if (!x || !y) return false
  const tolerance = x.length >= 12 ? 2 : x.length >= 6 ? 1 : 0
  return distance(x, y) <= tolerance
}

export function findSong(results, artist, title) {
  const who = normalize(artist)
  // el artista puede ser el principal o venir como invitado en el título
  const byArtist = (r) => normalize(r.artist.name).includes(who) || r.title.toLowerCase().includes(artist.toLowerCase())
  return results.find((r) => byArtist(r) && sameTitle(title, r.title)) || null
}
