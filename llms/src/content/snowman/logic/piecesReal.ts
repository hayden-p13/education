// The small trained table, ready to cut text with.
import { BYTES, clusters, makeEncoder, pieceBytes } from './piecesBpe'
import { MERGES } from './piecesTable'

const BYTE_TABLE = pieceBytes(MERGES)

export const encode = makeEncoder(MERGES)
export const split = (text: string) => clusters(encode(text), BYTE_TABLE)
export const BOX_SIZE = BYTES + MERGES.length

const INVISIBLE = /[\p{Cc}\p{Cf}\p{Mn}\p{Me}\p{Zl}\p{Zp}]/u

/** A piece's text with spaces and invisible characters made visible. */
export function visible(text: string): string {
  return [...text].map((c) => (c === ' ' ? '␣' : c === '\n' ? '↵' : c === '\t' ? '⇥' : /\s/.test(c) || INVISIBLE.test(c) ? '◌' : c)).join('')
}
