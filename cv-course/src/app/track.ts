// Puts the Ms. Snowman track together: this course's lesson list, and the full lessons it links to and from.
import { allEntries } from '../content/registry'
import { snowmanEntries } from '../content/snowman'
import { config } from '../content/snowman/config'
import { snowmanWords } from '../content/snowman/glossary'
import { GLOSSARY } from '../content/glossary'
import { ML_TERMS } from '../track/mlTerms'
import { makeTrack } from '../track/trackRegistry'

const SHORT = { shelf: 'Shelf', fall: 'Fall', food: 'Food' } as const

export const track = makeTrack(
  config,
  snowmanEntries,
  // Case-study chapters are numbered within their study, so the number needs its name.
  allEntries.map((e) => ({ path: e.path, title: e.title, number: e.group === 'course' ? e.number : `${SHORT[e.group]} ${e.number}` })),
)

/** Words the track's lessons may link to: this course's own, and shared ones the full glossary does not define. */
export const plainWords = [...snowmanWords, ...ML_TERMS.filter((w) => !GLOSSARY.some((g) => g.id === w.id))]

/** Is the reader in the track? Its lessons, and the glossary reached through one of its words. */
export const inTrack = (pathname: string, hash: string): boolean =>
  pathname === '/snowman' || pathname.startsWith('/snowman/') || (pathname === '/glossary' && plainWords.some((w) => '#' + w.id === hash))
