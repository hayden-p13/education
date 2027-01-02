import { describe, expect, it } from 'vitest'
import { findEntry } from '../registry'
import { GLOSSARY, glossaryById } from '.'

const pages = import.meta.glob<string>('../*/pages/*.tsx', { query: '?raw', import: 'default', eager: true })
const linked = Object.entries(pages).flatMap(([file, src]) => [...src.matchAll(/<Term id="([^"]+)"/g)].map((m) => ({ file, id: m[1] })))

describe('glossary', () => {
  it('has unique kebab-case ids', () => {
    const ids = GLOSSARY.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id, id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it('has unique display names', () => {
    const names = GLOSSARY.map((t) => t.term.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
  })
  it('points every term at an existing page and heading', () => {
    for (const t of GLOSSARY) {
      const [path, hash] = t.where.split('#')
      const e = findEntry(path)
      expect(e, `${t.id}: ${t.where}`).toBeDefined()
      expect(hash, `${t.id}: needs a #section`).toBeTruthy()
      expect(e!.headings.map((h) => h.id), `${t.id}: #${hash}`).toContain(hash)
    }
  })
  it('keeps definitions plain: one or two sentences, no TeX or markup', () => {
    for (const t of GLOSSARY) {
      expect(t.def.length, t.id).toBeGreaterThan(20)
      expect(t.def.length, t.id).toBeLessThan(400)
      expect(t.def, t.id).not.toMatch(/[\\$<>`]|—/)
    }
  })
  it('links only to known terms, and links every term from some page', () => {
    for (const { file, id } of linked) expect(glossaryById.has(id), `${file}: unknown term ${id}`).toBe(true)
    for (const t of GLOSSARY) expect(linked.some((l) => l.id === t.id), `${t.id} is never linked with <Term>`).toBe(true)
  })
})
