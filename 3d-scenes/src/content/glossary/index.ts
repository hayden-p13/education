import type { GlossaryTerm } from './types'

export type { GlossaryTerm } from './types'

// One file per lesson, lessons/m<NN>.ts, each exporting `terms: GlossaryTerm[]`. New files are picked up automatically.
const files = import.meta.glob<{ terms: GlossaryTerm[] }>('./lessons/*.ts', { eager: true })

/** Every glossary term, sorted by display name. */
export const GLOSSARY: GlossaryTerm[] = Object.values(files)
  .flatMap((m) => m.terms)
  .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))

export const glossaryById = new Map(GLOSSARY.map((t) => [t.id, t]))
