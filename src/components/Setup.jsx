import { useState } from 'react'
import { planTeams } from '../logic/tournament.js'
import { parsePeople, sheetCsvUrl } from '../logic/people.js'
import { ACTIVITIES } from '../data/activities.js'

const LINK_KEY = 'muerte-subita-sheet'

function describe(sizes) {
  const counts = sizes.reduce((m, s) => ({ ...m, [s]: (m[s] || 0) + 1 }), {})
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([size, n]) => `${n} de ${size}`).join(' + ')
}

function summary(list) {
  const count = (key, value) => list.filter((p) => p[key] === value).length
  const parts = [['g', 'F', 'mujeres'], ['g', 'M', 'hombres'], ['g', 'X', 'sin género'],
    ['r', '20', 'de 20'], ['r', '30', 'de 30'], ['r', '40', 'de 40+'], ['r', '?', 'sin edad']]
  return `${list.length} personas: ` + parts.map(([k, v, label]) => [count(k, v), label]).filter(([n]) => n).map(([n, l]) => `${n} ${l}`).join(' · ')
}

async function fromSheet(link) {
  const response = await fetch(sheetCsvUrl(link), { cache: 'no-store' })
  const text = await response.text()
  // una hoja privada responde con la página de inicio de sesión
  if (!response.ok || text.trimStart().startsWith('<')) throw new Error('privada')
  const list = parsePeople(text)
  if (!list.length) throw new Error('vacía')
  return list
}

export default function Setup({ onStart }) {
  const [total, setTotal] = useState(75)
  const [size, setSize] = useState(3)
  const [link, setLink] = useState(() => localStorage.getItem(LINK_KEY) || '')
  const [sheet, setSheet] = useState(null)
  const [text, setText] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [enabled, setEnabled] = useState(Object.keys(ACTIVITIES))

  let manual = []
  let manualError = false
  try { manual = parsePeople(text) } catch { manualError = true }
  // la hoja de Drive manda sobre el archivo o el texto
  const list = link.trim() ? sheet || [] : manual
  const count = list.length || total
  const fits = count >= 4 && count <= 500
  const valid = enabled.length > 0 && !manualError && (link.trim() ? !sheet || fits : fits)

  const changeLink = (value) => {
    setLink(value)
    setSheet(null)
    setStatus('')
    localStorage.setItem(LINK_KEY, value)
  }

  const load = async () => {
    setBusy(true)
    setStatus('Leyendo la hoja…')
    try {
      const people = await fromSheet(link)
      setSheet(people)
      setStatus('')
      return people
    } catch {
      setSheet(null)
      setStatus('No pude leer la hoja. Revisa la conexión y que esté compartida como “Cualquier persona con el enlace”.')
    } finally {
      setBusy(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!valid || busy) return
    // se vuelve a leer la hoja para tomar los últimos cambios
    const people = link.trim() ? await load() : manual
    if (!people) return
    const n = people.length || total
    if (n < 4 || n > 500) return
    const players = people.length ? people.map((p) => p.name) : Array.from({ length: n }, (_, i) => `#${i + 1}`)
    const known = people.some((p) => p.g !== 'X' || p.r !== '?')
    onStart({
      players, size, enabled, anonymous: !people.length,
      people: known ? Object.fromEntries(people.map((p) => [p.name, { g: p.g, r: p.r }])) : null,
    })
  }

  const toggle = (id) => setEnabled(enabled.includes(id) ? enabled.filter((x) => x !== id) : [...enabled, id])
  const readFile = async (e) => {
    const file = e.target.files[0]
    if (file) { changeLink(''); setText(await file.text()) }
  }

  return (
    <main className="screen">
      <h1 className="logo">MUERTE <span>SÚBITA</span></h1>
      <p className="sub">Duelo musical por equipos · al mejor de 3</p>
      <form className="panel" onSubmit={submit}>
        <div className="fields">
          <label>Personas
            <input type="number" min="4" max="500" value={list.length || total || ''} disabled={list.length > 0}
              onChange={(e) => setTotal(Number(e.target.value))} />
          </label>
          <label>Personas por grupo
            <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
              {[2, 3, 4, 5, 6, 7, 8, 10].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <p className="preview">
          {link.trim() && !sheet ? 'Los grupos se arman con lo que haya en la hoja'
            : fits ? <><b>{planTeams(count, size).length} grupos</b> · {describe(planTeams(count, size))}</>
              : 'Se necesitan de 4 a 500 personas.'}
        </p>
        <details open={Boolean(link || text)}>
          <summary>Participantes (Nombre, Edad, Género)</summary>
          <div className="source">
            <div className="row nowrap">
              <input type="url" value={link} onChange={(e) => changeLink(e.target.value)} placeholder="Enlace de la hoja de Google Sheets" aria-label="Enlace de la hoja" />
              <button type="button" disabled={!link.trim() || busy} onClick={load}>Probar</button>
            </div>
            {!link.trim() && (
              <>
                <label className="file">…o sube un archivo CSV / JSON <input type="file" accept=".csv,.json,.txt" onChange={readFile} /></label>
                <textarea rows="6" value={text} onChange={(e) => setText(e.target.value)} aria-label="Lista de participantes"
                  placeholder={'…o escríbelos aquí, uno por línea:\nNombre, Edad, Género\nAna, 27, F\nLuis, 34, M'} />
              </>
            )}
            {list.length > 0 && <p className="hint-small">✅ {summary(list)}</p>}
            {(status || manualError) && <p className="warn">{manualError ? 'El JSON tiene un error de formato.' : status}</p>}
            <a href="participantes-ejemplo.csv" download>Descargar plantilla</a>
          </div>
        </details>
        <div className="chips">
          {Object.entries(ACTIVITIES).map(([id, a]) => (
            <button type="button" key={id} className={enabled.includes(id) ? 'chip on' : 'chip'} aria-pressed={enabled.includes(id)}
              style={{ '--c': a.color }} onClick={() => toggle(id)}>
              {a.icon} {a.title}
            </button>
          ))}
        </div>
        <button className="cta" disabled={!valid || busy}>{busy ? 'Cargando…' : '¡Armar grupos!'}</button>
      </form>
    </main>
  )
}
