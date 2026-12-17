import { pickTrack, searchUrl, artistUrl, otherTracks } from './itunes.js'
import { findSong } from './validate.js'

const cache = new Map()
let seq = 0

// JSONP: evita problemas de CORS desde GitHub Pages
function jsonp(url) {
  return new Promise((resolve, reject) => {
    const name = `__itunes${++seq}`
    const script = document.createElement('script')
    const done = () => { clearTimeout(timer); window[name] = () => {}; script.remove() }
    const timer = setTimeout(() => { done(); reject(new Error('timeout')) }, 8000)
    window[name] = (data) => { done(); resolve(data) }
    script.onerror = () => { done(); reject(new Error('red')) }
    script.src = `${url}&callback=${name}`
    document.body.appendChild(script)
  })
}

export function findTrack(artist, title) {
  const key = `${artist}|${title}`
  if (!cache.has(key)) {
    const promise = jsonp(searchUrl(artist, title)).then((d) => {
      const track = pickTrack(d.results, artist, title)
      if (!track) throw new Error('sin resultado')
      return track
    })
    promise.catch(() => cache.delete(key))
    cache.set(key, promise)
  }
  return cache.get(key)
}

/** Devuelve la canción encontrada en Deezer o null si no es de ese artista. */
export async function checkSong(artist, title) {
  const query = new URLSearchParams({ q: `${artist} ${title}`, limit: '30', output: 'jsonp' })
  const d = await jsonp(`https://api.deezer.com/search?${query}`)
  if (!d.data) throw new Error('Deezer no respondió')
  return findSong(d.data, artist, title)
}

export async function artistTracks(artist) {
  const d = await jsonp(artistUrl(artist))
  return otherTracks(d.results, artist)
}
