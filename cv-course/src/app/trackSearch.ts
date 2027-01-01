// The search index while the reader is in the Ms. Snowman track: its lessons, their sections and its words.
import type { SearchItem } from './searchIndex'
import { plainWords, track } from './track'

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export function buildTrackIndex(): SearchItem[] {
  const items: SearchItem[] = []
  for (const e of track.entries) {
    const label = `${e.number} ${e.title}`
    items.push({ kind: 'page', title: e.title, subtitle: `Ms. Snowman · ${e.number}${e.Component ? '' : ' · soon'}`, path: e.path, haystack: norm(`${label} ${e.idea}`) })
    for (const h of e.headings) items.push({ kind: 'heading', title: h.text, subtitle: label, path: e.path, hash: h.id, haystack: norm(h.text) })
  }
  for (const w of plainWords) items.push({ kind: 'term', title: w.term, subtitle: 'Words', path: '/glossary', hash: w.id, haystack: norm(w.term) })
  return items
}
