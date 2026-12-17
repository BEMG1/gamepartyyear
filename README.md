# Muerte Súbita — Duelo musical por equipos

Torneo de eliminación directa para proyectar en fiestas. Un presentador controla todo.

## Uso

    npm install
    npm run dev          # desarrollo
    npm test             # lógica del torneo
    npm run check:songs  # verifica que cada canción tenga audio
    npm run deploy       # publica en GitHub Pages (rama gh-pages)

Tras el primer deploy: GitHub → Settings → Pages → rama `gh-pages`, carpeta `/ (root)`.

## Participantes

Hoja de Google con columnas `Nombre, Edad, Genero`, compartida como "Cualquier persona con el enlace: Lector".
Pega el enlace en la configuración (queda guardado solo en ese navegador; no lo subas al repo).
También sirve subir un CSV/JSON o escribir la lista.

## Reglas

- Grupos equilibrados por género y edad (20s, 30s, 40+); en la recta final, parejas mixtas.
- Cada duelo es al mejor de 3 actividades. Quien pierde, sale.
- Con número impar de equipos, uno pasa directo.
- Cuando quedan 12 personas o menos (o 3 equipos o menos), se reorganizan en parejas.
- Al final ganan exactamente 2 personas.

Preguntas: `src/data/questions.js`. El audio son fragmentos de iTunes (necesita internet).
"3 canciones" se valida contra la API de Deezer; el presentador puede aceptar una respuesta a mano.
