// Lee la lista de participantes (CSV de Google Sheets, archivo o texto) y la normaliza.
const plain = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

export function gender(value) {
  const v = plain(value)
  if (/^(f|mujer|femenino|female)$/.test(v)) return 'F'
  if (/^(m|h|hombre|masculino|male)$/.test(v)) return 'M'
  return 'X'
}

export function ageRange(value) {
  const age = parseInt(value, 10)
  if (!age) return '?'
  return age < 30 ? '20' : age < 40 ? '30' : '40'
}

function csvRows(text) {
  const sep = [',', ';', '\t'].map((s) => [s, text.split('\n')[0].split(s).length]).sort((a, b) => b[1] - a[1])[0][0]
  const rows = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (c === '"') quoted = true
    else if (c === sep) { rows.at(-1).push(cell); cell = '' }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]) }
    else if (c !== '\r') cell += c
  }
  rows.at(-1).push(cell)
  return rows
}

/** Devuelve [{ name, g, r }]. Columnas: Nombre, Edad, Genero (o solo nombres). */
export function parsePeople(text) {
  const body = text.replace(/^\uFEFF/, '').trim()
  if (!body) return []
  let rows
  if (/^[[{]/.test(body)) {
    const data = JSON.parse(body)
    rows = (Array.isArray(data) ? data : Object.values(data)[0]).map((item) => {
      const fields = Object.fromEntries(Object.entries(item).map(([k, v]) => [plain(k), v]))
      return [fields.nombre, fields.edad, fields.genero]
    })
  } else {
    rows = csvRows(body)
    const header = rows[0].map(plain)
    if (header.some((h) => h.startsWith('nombre'))) {
      const columns = ['nombre', 'edad', 'genero'].map((key) => header.findIndex((h) => h.startsWith(key)))
      rows = rows.slice(1).map((row) => columns.map((i) => row[i]))
    }
  }
  // nombres repetidos se numeran para poder distinguirlos
  const seen = {}
  return rows
    .filter((row) => String(row[0] ?? '').trim())
    .map(([name, age, sex]) => {
      const n = String(name).trim()
      seen[n] = (seen[n] || 0) + 1
      return { name: seen[n] > 1 ? `${n} (${seen[n]})` : n, g: gender(sex), r: ageRange(age) }
    })
}

/** Convierte el enlace normal de una hoja de Google en su descarga CSV. */
export function sheetCsvUrl(link) {
  const url = link.trim()
  if (/\/spreadsheets\/d\/e\//.test(url)) return url.replace(/\/pub(html)?.*$/, '/pub?output=csv')
  const id = url.match(/\/spreadsheets\/d\/([\w-]+)/)?.[1]
  if (!id) return url
  const gid = url.match(/[#?&]gid=(\d+)/)?.[1]
  return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv${gid ? `&gid=${gid}` : ''}`
}
