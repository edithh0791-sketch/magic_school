// Stable numeric chapter IDs are part of the saved game format.
export const chapterCount = 126
export const isChapter = id => Number.isInteger(id) && id >= 0 && id < chapterCount

export function bookmark(raw, unlocked){
  if (!raw || !unlocked.includes(raw.id) || !Array.isArray(raw.queue)) return null
  if (!Number.isInteger(raw.index) || raw.index < 0 || raw.index >= 60) return null
  return {
    id: raw.id,
    queue: [...new Set(raw.queue.filter(isChapter))].slice(0, 6),
    index: raw.index,
    after: ['prologue','graduation','finale','rift','seal','chapter','memory','trial','heirloom','ferry','arrival','district','stamp','chronometer','tideVictory','tideEnd','rail','railArrival','railResult','table'].includes(raw.after) ? raw.after : 'library'
  }
}
