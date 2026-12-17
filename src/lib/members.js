// Sin nombres, nadie se numera: solo importa cuántas personas tiene el grupo.
export const members = (team, anonymous) => (anonymous ? `${team.members.length} personas` : team.members.join(' · '))
