import { useEffect, useRef, useState } from 'react'
import { ACTIVITIES } from '../data/activities.js'
import { findTrack, checkSong, artistTracks } from '../lib/music.js'
import { sameTitle } from '../lib/validate.js'
import { shuffle } from '../logic/tournament.js'
import { sfx } from '../lib/sound.js'

function Timer({ seconds, done }) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(true)
  useEffect(() => {
    if (done || !running || left <= 0) return
    const id = setTimeout(() => {
      setLeft(left - 1)
      if (left === 1) sfx.end()
      else if (left <= 6) sfx.tick()
    }, 1000)
    return () => clearTimeout(id)
  }, [left, running, done])
  return (
    <button className={left <= 5 && !done ? 'timer hot' : 'timer'} style={{ '--p': left / seconds }} title="Pausar / seguir" onClick={() => setRunning(!running)}>
      <span>{running || done ? left : '⏸'}</span>
    </button>
  )
}

function Player({ artist, title, soften, clip, more }) {
  const audio = useRef(null)
  const [track, setTrack] = useState(null)
  const [status, setStatus] = useState('loading')
  const [soft, setSoft] = useState(false)
  const stop = useRef(null)
  const others = useRef(null)
  const [searching, setSearching] = useState(false)
  const [notice, setNotice] = useState(null)

  const anotherSong = async () => {
    setSearching(true)
    setNotice(null)
    try {
      others.current ||= (await artistTracks(artist)).filter((s) => s.trackId !== track.trackId)
      const next = others.current.splice(Math.floor(Math.random() * others.current.length), 1)[0]
      if (next) setTrack(next)
      else setNotice('No hay más canciones de este artista')
    } catch {
      others.current = null
      setNotice('No se pudo buscar otra canción')
    }
    setSearching(false)
  }

  useEffect(() => {
    let alive = true
    findTrack(artist, title)
      .then((found) => { if (alive) { setTrack(found); setStatus('paused') } })
      .catch(() => { if (alive) setStatus('error') })
    return () => { alive = false }
  }, [artist, title])

  const play = () => {
    const a = audio.current
    a.play().catch(() => setStatus('paused'))
  }
  useEffect(() => { if (track) play() }, [track])
  useEffect(() => () => clearTimeout(stop.current), [])
  // fragmento corto: se corta solo y cada "play" vuelve a sonar lo mismo desde el inicio
  const started = () => {
    setStatus('playing')
    clearTimeout(stop.current)
    if (clip) stop.current = setTimeout(() => audio.current?.pause(), (clip - audio.current.currentTime) * 1000)
  }
  const replay = () => { audio.current.currentTime = 0; play() }

  if (status === 'error') return <p className="warn">No se pudo cargar el audio. Usa “Otra pregunta”.</p>
  return (
    <div className="player">
      {track && (
        <audio ref={audio} src={track.previewUrl} onPlaying={started} onPause={() => { clearTimeout(stop.current); setStatus('paused') }}
          onTimeUpdate={(e) => {
            // en vez de cortar, la pista sigue bajita como guía
            const low = soften > 0 && e.target.currentTime >= soften
            e.target.volume = low ? 0.15 : 1
            setSoft(low)
          }} />
      )}
      {soft && <p className="hint">🎤 ¡Canten!</p>}
      <div className={`equalizer ${status}`}>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <div className="row">
        <button disabled={!track} onClick={() => (status === 'playing' ? audio.current.pause() : clip ? replay() : play())}>
          {status === 'loading' ? 'Cargando…' : status === 'playing' ? '⏸ Pausa' : clip ? `▶ Sonar ${clip} s` : '▶ Sonar'}
        </button>
        {more
          ? <button disabled={!track || searching} onClick={anotherSong}>{searching ? 'Buscando…' : '🎵 Otra canción del artista'}</button>
          : <button disabled={!track} onClick={replay}>⟲ Repetir</button>}
      </div>
      {notice && <p className="warn">{notice}</p>}
    </div>
  )
}

function SongChecker({ artist, onComplete }) {
  const [text, setText] = useState('')
  const [songs, setSongs] = useState([])
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  // avisa al temporizador cuando ya están las 3
  useEffect(() => { onComplete(songs.length >= 3) }, [songs.length])

  const accept = (title) => {
    setSongs((list) => [...list, title])
    setText('')
    setMessage(null)
    sfx.tick()
  }

  const submit = async (e) => {
    e.preventDefault()
    const title = text.trim()
    if (!title || busy) return
    if (songs.some((s) => sameTitle(title, s))) return setMessage({ text: 'Esa ya la dijeron' })
    setBusy(true)
    try {
      const found = await checkSong(artist, title)
      if (found) accept(found.title)
      else setMessage({ text: `❌ No encontré “${title}” de ${artist}`, title })
    } catch {
      setMessage({ text: 'No se pudo validar (sin conexión)', title })
    }
    setBusy(false)
  }

  return (
    <div className="checker">
      <ol className="songs">
        {[0, 1, 2].map((i) => <li key={i} className={songs[i] ? 'ok' : ''}>{songs[i] ? `✅ ${songs[i]}` : i + 1}</li>)}
      </ol>
      {songs.length >= 3 ? <p className="answer">¡Completaron las 3!</p> : (
        <form className="row" onSubmit={submit}>
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe la canción y Enter" aria-label="Canción" />
          <button disabled={busy || !text.trim()}>{busy ? 'Buscando…' : 'Validar'}</button>
        </form>
      )}
      {message && (
        <div className="row">
          <span className="warn">{message.text}</span>
          {message.title && <button onClick={() => accept(message.title)}>Aceptar igual</button>}
        </div>
      )}
      {songs.length > 0 && <button onClick={() => { setSongs([]); setMessage(null) }}>⟲ Borrar (turno del otro grupo)</button>}
    </div>
  )
}

const DECADES = { 1980: 'Los 80', 1990: 'Los 90', 2000: '2000s', 2010: '2010s', 2020: '2020s' }

function Era({ item: [artist, title, decade], teams, onWinner, onComplete }) {
  const [options] = useState(() => {
    const others = shuffle(Object.keys(DECADES).map(Number).filter((d) => d !== decade)).slice(0, 2)
    return [decade, ...others].sort()
  })
  const [turn, setTurn] = useState(null)
  const [wrong, setWrong] = useState([])
  const [solved, setSolved] = useState(false)

  const answer = (option) => {
    if (option === decade) {
      setSolved(true)
      onComplete(true)
      setTimeout(() => onWinner(turn.id), 2000)
    } else {
      setWrong([...wrong, option])
      setTurn(teams.find((t) => t.id !== turn.id))
      sfx.end()
    }
  }
  const over = solved || wrong.length >= 2

  return (
    <>
      <Player artist={artist} title={title} clip={solved || over ? 0 : 7} />
      {!turn && !over && (
        <div className="row">
          <span>¿Quién responde primero?</span>
          {teams.map((t) => <button key={t.id} onClick={() => setTurn(t)}>{t.name}</button>)}
        </div>
      )}
      {wrong.length === 1 && !solved && (
        <p className="rebound" role="alert">❌ Respuesta equivocada, respuesta rebote para el otro grupo</p>
      )}
      {turn && !over && <p className="hint">Responde {turn.name}</p>}
      <div className="options">
        {options.map((o) => (
          <button key={o} disabled={!turn || over || wrong.includes(o)}
            className={over && o === decade ? 'right-answer' : wrong.includes(o) ? 'wrong-answer' : ''} onClick={() => answer(o)}>
            {DECADES[o]}
          </button>
        ))}
      </div>
      {over && <p className="answer">{artist} — “{title}”{!solved && ' · Nadie suma, pasen a otra pregunta'}</p>}
    </>
  )
}

export default function Challenge({ challenge, teams, onWinner, onSkip }) {
  const { type, index } = challenge
  const activity = ACTIVITIES[type]
  const item = activity.pool[index]
  const [revealed, setRevealed] = useState(false)
  const [clues, setClues] = useState(1)
  const [hint, setHint] = useState(false)
  const [done, setDone] = useState(false)

  let body, answer
  if (type === 'era') {
    body = <Era item={item} teams={teams} onWinner={onWinner} onComplete={setDone} />
  } else if (type === 'song' || type === 'lyrics') {
    const [artist, title] = item
    body = (
      <>
        {type === 'lyrics' && <h3>{title} — {artist}</h3>}
        {/* al revelar, "Sigue la canción" recupera el volumen para comprobar */}
        <Player artist={artist} title={title} soften={type === 'lyrics' && !revealed ? 12 : 0}
          clip={type === 'song' && !revealed ? 5 : 0} more={type === 'song'} />
      </>
    )
    answer = type === 'song' ? artist : '🔊 Volumen completo: comprueben cómo iba'
  } else if (type === 'three') {
    body = (
      <>
        <h3 className="big">{item[0]}</h3>
        <SongChecker artist={item[0]} onComplete={setDone} />
      </>
    )
    answer = `Ejemplos: ${item[1].join(' · ')}`
  } else if (type === 'bio') {
    body = (
      <>
        <ol className="clues">{item[1].slice(0, clues).map((c) => <li key={c}>{c}</li>)}</ol>
        {clues < item[1].length && <button onClick={() => setClues(clues + 1)}>+ Otra pista</button>}
      </>
    )
    answer = item[0]
  } else {
    body = (
      <>
        <div className="emojis">{item[0]}</div>
        {hint ? <p className="hint">🎤 {item[2]}</p> : <button onClick={() => setHint(true)}>💡 Pista: artista</button>}
      </>
    )
    answer = `“${item[1]}” — ${item[2]}`
  }

  return (
    <section className="panel">
      <Timer seconds={activity.seconds} done={done} />
      <p className="kicker">{activity.icon} {activity.title}</p>
      {body}
      {revealed && <p className="answer">{answer}</p>}
      <div className="row">
        {type !== 'era' && <button onClick={() => setRevealed(true)} disabled={revealed}>👁 Revelar</button>}
        <button onClick={onSkip}>⏭ Otra pregunta</button>
      </div>
    </section>
  )
}
