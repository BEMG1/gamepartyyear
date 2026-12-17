import { SONGS, THREE_SONGS, BIOS, EMOJIS, ERAS } from './questions.js'

export const ACTIVITIES = {
  song: { title: 'Adivina el artista', icon: '🎧', color: '#22d3ee', seconds: 30, pool: SONGS,
    rule: 'Suenan 5 segundos de una canción. El primero que levante la mano responde; si falla, responde el rival.' },
  three: { title: '3 canciones de…', icon: '🎤', color: '#f472b6', seconds: 30, pool: THREE_SONGS,
    rule: 'El primer equipo que diga 3 canciones del artista gana.' },
  bio: { title: '¿Quién soy?', icon: '🕵️', color: '#a78bfa', seconds: 45, pool: BIOS,
    rule: 'Se revelan pistas una a una. Un intento por equipo en cada pista.' },
  lyrics: { title: 'Sigue la canción', icon: '🎶', color: '#fbbf24', seconds: 30, pool: SONGS,
    rule: 'A los 12 s la música baja: canten encima. El equipo que mejor la siga, gana.' },
  era: { title: '¿De qué época es?', icon: '📼', color: '#fb923c', seconds: 30, pool: ERAS,
    rule: 'Suenan 7 segundos. Elijan la década; si fallan, hay rebote para el otro grupo.' },
  emoji: { title: 'Canción en emojis', icon: '🧩', color: '#4ade80', seconds: 30, pool: EMOJIS,
    rule: 'Adivinen la canción escondida en los emojis.' },
}
